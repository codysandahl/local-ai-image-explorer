class ProviderError(Exception):
    code = "provider_error"

    def __init__(self, message: str, stage: str):
        super().__init__(message)
        self.message = message
        self.stage = stage


class ProviderTimeoutError(ProviderError):
    code = "upstream_timeout"


class ProviderRequestError(ProviderError):
    code = "upstream_request_error"
