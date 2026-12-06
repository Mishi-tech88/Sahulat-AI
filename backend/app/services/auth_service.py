"""
Password hashing using bcrypt directly.

Note: passlib 1.7.4 is incompatible with bcrypt >= 4.1 (the __about__ attribute
was removed and passlib's internal self-test hits bcrypt 5.x's strict 72-byte
limit). We bypass passlib and use bcrypt's API directly.

Existing passlib-generated hashes ($2b$...) remain verifiable because passlib
uses the same underlying bcrypt format.
"""
import logging

import bcrypt

log = logging.getLogger(__name__)

BCRYPT_ROUNDS = 12
MAX_PW_BYTES = 72


def _prepare(password: str) -> bytes:
    """Encode and truncate to bcrypt's 72-byte limit."""
    return password.encode("utf-8")[:MAX_PW_BYTES]


def hash_password(password: str) -> str:
    return bcrypt.hashpw(_prepare(password), bcrypt.gensalt(rounds=BCRYPT_ROUNDS)).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    if not password or not hashed:
        return False
    try:
        return bcrypt.checkpw(_prepare(password), hashed.encode("utf-8"))
    except Exception as e:
        log.warning("Password verification failed: %s", e)
        return False
    
    
    
    
# from passlib.context import CryptContext

# pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")

# def hash_password(password: str) -> str:
#     return pwd_ctx.hash(password)

# def verify_password(password: str, hashed: str) -> bool:
#     try:
#         return pwd_ctx.verify(password, hashed)
#     except Exception:
#         return False