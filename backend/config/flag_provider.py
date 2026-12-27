"""Configure the LaunchDarkly implementation of OpenFeature."""

from ld_openfeature import Config, LaunchDarklyProvider
from ldclient.integrations import Files
from openfeature.provider import FeatureProvider


def create_provider(sdk_key: str, datafile: str, *, wait: bool) -> FeatureProvider:
    # File mode takes precedence over a remote key.
    config = Config(
        "local" if datafile else sdk_key,
        update_processor_class=Files.new_data_source([str(datafile)])
        if datafile
        else None,
        send_events=False,
        diagnostic_opt_out=True,
        all_attributes_private=True,
    )
    # With None, OpenFeature waits for readiness in the background.
    # Only the diagnostic command waits for a remote connection.
    start_wait = 5 if wait else None
    return LaunchDarklyProvider(config, start_wait=0 if datafile else start_wait)
