import logging


class PrivatePaths(logging.Filter):
    def filter(self, record):
        return (
            "/api/v2/" not in record.getMessage()
            and "/public/tastings/" not in record.getMessage()
            and "/share/" not in record.getMessage()
        )
