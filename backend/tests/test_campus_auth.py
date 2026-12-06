import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from app.main import app


class CampusAccountTest(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.headers = {"Authorization": "Bearer test-token"}
        self.env = patch.dict(os.environ, {"GOOGLE_WEB_CLIENT_ID": "test-audience",
                                           "KARUNYA_HOSTED_DOMAINS": "campus.example"})
        self.env.start()
        self.addCleanup(self.env.stop)

    def test_missing_registration(self):
        with patch.dict(os.environ, {"GOOGLE_WEB_CLIENT_ID": ""}):
            self.assertEqual(self.client.get("/api/auth/me").status_code, 503)

    def test_missing_token(self):
        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)

    @patch("app.campus_auth.id_token.verify_oauth2_token", side_effect=ValueError)
    def test_invalid_token(self, verify):
        self.assertEqual(self.client.get("/api/auth/me", headers=self.headers).status_code, 401)
        self.assertEqual(verify.call_args.args[2], "test-audience")

    @patch("app.campus_auth.id_token.verify_oauth2_token")
    def test_workspace_membership(self, verify):
        claims = {"email": "student@campus.example", "sub": "123", "exp": 2000000000,
                  "email_verified": True, "hd": "campus.example"}
        for changes in [{"hd": "outside.example"}, {"hd": ""}, {"email_verified": False}]:
            with self.subTest(changes=changes):
                verify.return_value = {**claims, **changes}
                self.assertEqual(self.client.get("/api/auth/me", headers=self.headers).status_code, 403)
        verify.return_value = claims
        response = self.client.get("/api/auth/me", headers=self.headers)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["cache-control"], "no-store")
        self.assertEqual(response.json(), {"email": claims["email"], "expiresAt": claims["exp"]})
