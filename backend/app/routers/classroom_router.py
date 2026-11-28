from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, File, Form, Header, HTTPException, UploadFile

from app.services.classroom_service import (
    create_classroom_coursework,
    create_classroom_material,
    get_all_teacher_coursework,
    get_classroom_service,
    get_unsubmitted_classroom_students,
    upload_file_to_drive,
)

router = APIRouter(prefix="/api/classroom", tags=["Google Classroom"])


def _extract_bearer_token(authorization: Optional[str]) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Otentikasi Google Classroom diperlukan atau format Bearer token tidak valid.",
        )
    token = authorization.replace("Bearer ", "", 1).strip()
    if not token:
        raise HTTPException(
            status_code=401,
            detail="Token otentikasi kosong. Silakan login kembali.",
        )
    return token


def _raise_classroom_http_error(exc: Exception, action_label: str) -> None:
    error_msg = str(exc)
    auth_markers = (
        "invalid_grant",
        "Token has been expired or revoked",
        "UNAUTHENTICATED",
        "PERMISSION_DENIED",
        "invalid_credentials",
        "401",
        "403",
    )
    if any(marker.lower() in error_msg.lower() for marker in auth_markers):
        raise HTTPException(
            status_code=401,
            detail=f"Sesi atau izin Google Classroom tidak valid/kedaluwarsa ({error_msg}). Silakan login ulang.",
        )
    raise HTTPException(
        status_code=400,
        detail=f"{action_label}: {error_msg}",
    )


@router.get("/courses")
def get_teacher_courses(authorization: Optional[str] = Header(None)):
    """Mengambil daftar kelas di mana pengguna bertindak sebagai Pengajar (Mengajar)."""
    token = _extract_bearer_token(authorization)

    try:
        service = get_classroom_service(token)
        results = service.courses().list(teacherId="me", courseStates=["ACTIVE"]).execute()
        courses = results.get("courses", [])

        formatted_courses = [
            {
                "id": c.get("id"),
                "name": c.get("name"),
                "section": c.get("section", ""),
            }
            for c in courses
        ]
        return {"courses": formatted_courses}
    except HTTPException:
        raise
    except Exception as e:
        _raise_classroom_http_error(e, "Gagal mengambil kelas Classroom")


@router.get("/coursework")
def list_all_coursework(authorization: Optional[str] = Header(None)):
    """Mengambil seluruh tugas (PUBLISHED & DRAFT) dari semua kelas mengajar di Google Classroom."""
    token = _extract_bearer_token(authorization)

    try:
        service = get_classroom_service(token)
        tasks = get_all_teacher_coursework(service)
        return {"tasks": tasks}
    except HTTPException:
        raise
    except Exception as e:
        _raise_classroom_http_error(e, "Gagal memuat daftar tugas Classroom")


@router.post("/post-assignment")
async def post_assignment(
    course_id: str = Form(...),
    title: str = Form(...),
    description: Optional[str] = Form(""),
    deadline: Optional[str] = Form(None),
    scheduled_at: Optional[str] = Form(None),
    sheet_url: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    authorization: Optional[str] = Header(None),
):
    """Posting tugas baru ke Google Classroom sebagai PUBLISHED atau DRAFT Terjadwal."""
    token = _extract_bearer_token(authorization)

    if not course_id.strip() or not title.strip():
        raise HTTPException(
            status_code=400,
            detail="Parameter course_id dan title wajib diisi.",
        )

    try:
        service = get_classroom_service(token)

        drive_file_id = None
        if file and file.filename:
            file_bytes = await file.read()
            drive_file_id = upload_file_to_drive(
                user_oauth_token=token,
                file_content=file_bytes,
                filename=file.filename,
                mime_type=file.content_type or "application/octet-stream",
            )

        due_date = None
        due_time = None
        if deadline:
            if "T" not in deadline:
                raise HTTPException(
                    status_code=400,
                    detail="Format deadline tidak valid. Gunakan format YYYY-MM-DDTHH:MM.",
                )
            date_part, time_part = deadline.split("T", 1)
            year, month, day = map(int, date_part.split("-")[:3])
            time_chunks = time_part.split(":")
            hours = int(time_chunks[0])
            minutes = int(time_chunks[1])

            due_date = {"year": year, "month": month, "day": day}
            due_time = {"hours": hours, "minutes": minutes}

        iso_scheduled_time = None
        if scheduled_at:
            dt_local = datetime.fromisoformat(scheduled_at)
            if dt_local.tzinfo is None:
                dt_local = dt_local.astimezone()
            iso_scheduled_time = dt_local.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

        res = create_classroom_coursework(
            service=service,
            course_id=course_id.strip(),
            title=title.strip(),
            description=description or "",
            due_date=due_date,
            due_time=due_time,
            scheduled_time=iso_scheduled_time,
            drive_file_id=drive_file_id,
            link_url=sheet_url,
        )

        message = (
            "Tugas berhasil disimpan sebagai Draft Terjadwal di Google Classroom"
            if iso_scheduled_time
            else "Tugas dan lampiran berkas berhasil diposting ke Google Classroom"
        )

        return {
            "status": "success",
            "message": message,
            "course_id": course_id.strip(),
            "classroom_coursework_id": res.get("id"),
        }
    except HTTPException:
        raise
    except Exception as e:
        _raise_classroom_http_error(e, "Gagal memposting tugas")


@router.post("/post-material")
def post_material(
    course_id: str = Form(...),
    title: str = Form(...),
    description: Optional[str] = Form(""),
    link_url: Optional[str] = Form(None),
    authorization: Optional[str] = Header(None),
):
    """Posting materi pembelajaran ke Google Classroom."""
    token = _extract_bearer_token(authorization)

    if not course_id.strip() or not title.strip():
        raise HTTPException(
            status_code=400,
            detail="Parameter course_id dan title wajib diisi.",
        )

    try:
        service = get_classroom_service(token)
        res = create_classroom_material(
            service=service,
            course_id=course_id.strip(),
            title=title.strip(),
            description=description or "",
            link_url=link_url,
        )
        return {
            "status": "success",
            "message": "Materi berhasil diposting ke Google Classroom",
            "classroom_material_id": res.get("id"),
        }
    except HTTPException:
        raise
    except Exception as e:
        _raise_classroom_http_error(e, "Gagal memposting materi")


@router.get("/unsubmitted/{course_id}/{coursework_id}")
def check_unsubmitted(
    course_id: str,
    coursework_id: str,
    authorization: Optional[str] = Header(None),
):
    """Mengambil daftar siswa yang belum menyerahkan tugas (Missing/Assigned)."""
    token = _extract_bearer_token(authorization)

    try:
        service = get_classroom_service(token)
        return get_unsubmitted_classroom_students(service, course_id, coursework_id)
    except HTTPException:
        raise
    except Exception as e:
        _raise_classroom_http_error(e, "Gagal mengecek status pengumpulan")