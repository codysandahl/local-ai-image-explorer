import secrets

MAX_SEED = 2**31 - 1


def resolve_seed(requested: int | None) -> int:
    if requested is not None:
        return requested
    return secrets.randbelow(MAX_SEED)
