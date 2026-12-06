import os
from threading import local

import requests
from cachecontrol import CacheControl
from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from google.auth.exceptions import GoogleAuthError, TransportError
from google.auth.transport.requests import Request
from google.oauth2 import id_token


router = APIRouter()
bearer = HTTPBearer(auto_error=False)
transports = local()


def campus_identity(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    audience = os.getenv("GOOGLE_WEB_CLIENT_ID", "").strip()
    domains = {d.strip().lower() for d in os.getenv("KARUNYA_HOSTED_DOMAINS", "").split(",") if d.strip()}
    if not audience or not domains:
        raise HTTPException(503, "Campus sign-in is awaiting configuration.")
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(401, "Sign in with your campus Google account.")
    if not hasattr(transports, "request"):
        transports.request = Request(session=CacheControl(requests.Session()))
    try:
        claims = id_token.verify_oauth2_token(credentials.credentials, transports.request, audience)
    except (TransportError, requests.RequestException):
        raise HTTPException(503, "Google verification is temporarily unavailable.") from None
    except (ValueError, GoogleAuthError):
        raise HTTPException(401, "Sign in again to verify your account.") from None
    if (claims.get("hd", "").lower() not in domains or claims.get("email_verified") is not True
            or not claims.get("email") or not claims.get("sub")):
        raise HTTPException(403, "Choose an account managed by your university.")
    return {"email": claims["email"], "expiresAt": claims["exp"]}


@router.get("/api/auth/me")
def account(response: Response, identity=Depends(campus_identity)):
    response.headers["Cache-Control"] = "no-store"
    return identity
