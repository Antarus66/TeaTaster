import logging


class PrivatePaths(logging.Filter):
    def filter(self, record):
        return (
            "/public/tastings/" not in record.getMessage()
            and "/share/" not in record.getMessage()
        )
