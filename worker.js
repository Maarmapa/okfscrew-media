export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const key = url.pathname.slice(1)

    if (!key) return new Response('OKFS Media Worker', { status: 200 })

    const object = await env.BUCKET.get(key)

    if (!object) return new Response('Not found', { status: 404 })

    const headers = new Headers()
    object.writeHttpMetadata(headers)
    headers.set('Cache-Control', 'public, max-age=31536000')
    headers.set('Access-Control-Allow-Origin', '*')
    headers.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')

    // Range requests support (needed for video seeking)
    const range = request.headers.get('range')
    if (range) {
      headers.set('Accept-Ranges', 'bytes')
      headers.set('Content-Type', 'video/mp4')
    }

    return new Response(object.body, {
      status: 200,
      headers,
    })
  }
}
