"""Read-only comparison of private IMAP manifests, one mailbox at a time."""
from collections import Counter
import json
import sys


def inventory(folders):
    if not isinstance(folders, dict) or 'INBOX' not in folders:
        raise ValueError('incomplete manifest')
    for key, items in folders.items():
        if not isinstance(key, str) or not key.strip() or not isinstance(items, list) or not all(
                isinstance(item, str) and item.strip() for item in items):
            raise ValueError('invalid manifest')
    return {folder: Counter(items) for folder, items in folders.items()}


def compare(source, destination):
    old, new = inventory(source), inventory(destination)
    return {
        'source_messages': sum(sum(items.values()) for items in old.values()),
        'missing_folders': len(old.keys() - new.keys()),
        'destination_only_folders': len(new.keys() - old.keys()),
        'missing_messages': sum(sum((items - new.get(name, Counter())).values())
                                for name, items in old.items()),
        'destination_only': sum(sum((items - old.get(name, Counter())).values())
                                for name, items in new.items()),
    }


if __name__ == '__main__':
    try:
        result = compare(**json.load(sys.stdin))
    except (ValueError, TypeError, json.JSONDecodeError):
        sys.exit('Stop and verify both private manifests')
    print(json.dumps(result))
    sys.exit(int(any(result[key] for key in ('missing_folders', 'destination_only_folders', 'missing_messages', 'destination_only'))))
