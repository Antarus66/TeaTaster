function handler(event) {
    var permanent = false;
    var request = event.request;
    var host = request.headers.host;
    var headers = {
        'cache-control': {value: 'no-store'},
        'referrer-policy': {value: 'no-referrer'}
    };
    if (!host || host.multiValue || host.value.toLowerCase() !== 'teawheel.com' ||
        (request.method !== 'GET' && request.method !== 'HEAD')) {
        return {statusCode: 403, headers: headers};
    }

    // Decode once for route checks. Reject malformed, nested and ambiguous encodings.
    var path;
    try {
        path = decodeURIComponent(request.uri);
    } catch (error) {
        return {statusCode: 400, headers: headers};
    }
    if (path.charAt(0) !== '/' || /[%\\?#;\x00-\x1f\x7f]|\/\/|\/\.{1,2}(\/|$)/.test(path) ||
        /\/(accounts?|auth|oauth2?|login|sign[-_]?in|callback)(\/|$)/i.test(path)) {
        return {statusCode: 400, headers: headers};
    }

    headers.location = {value: 'https://www.teawheel.com/'};
    if (permanent) {
        headers['cache-control'].value = 'max-age=300';
    }
    return {statusCode: permanent ? 301 : 302, headers: headers};
}
