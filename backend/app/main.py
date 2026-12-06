from fastapi import FastAPI, HTTPException
from .provider import MockStudentDataProvider
from .campus_auth import router as campus_auth_router

app = FastAPI(title="Karunya One API", version="0.1.0")
provider = MockStudentDataProvider()
app.include_router(campus_auth_router)

@app.get('/health')
async def health(): return {'status': 'ok', 'provider': 'mock'}

@app.post('/api/auth/login', status_code=501)
async def login():
    raise HTTPException(status_code=501, detail='Use Google campus sign-in in the mobile app.')
@app.get('/api/student/profile')
async def profile(): return await provider.get_profile()
@app.get('/api/student/attendance')
async def attendance(): return await provider.get_attendance()
@app.get('/api/student/timetable')
async def timetable(): return await provider.get_timetable()
@app.get('/api/student/marks')
async def marks(): return await provider.get_marks()
@app.get('/api/student/exams')
async def exams(): return await provider.get_exams()
@app.get('/api/student/fees')
async def fees(): return await provider.get_fees()
@app.get('/api/student/notifications')
async def notifications(): return await provider.get_notifications()
@app.post('/api/assistant/query')
async def assistant_query():
    raise HTTPException(status_code=501, detail='Configure an authorized AI provider before enabling server assistant queries.')
