// backend/src/platforms/wordpress/xmlrpc-client.ts

interface WordPressConfig {
  url: string
  username: string
  password: string
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export async function wpNewPost(config: WordPressConfig, post: {
  title: string
  content: string
  status: 'draft' | 'publish'
}): Promise<{ postId: string; postUrl: string }> {
  const xml = `<?xml version="1.0"?>
<methodCall>
  <methodName>wp.newPost</methodName>
  <params>
    <param><value><int>0</int></value></param>
    <param><value><string>${escapeXml(config.username)}</string></value></param>
    <param><value><string>${escapeXml(config.password)}</string></value></param>
    <param><value><struct>
      <member><name>post_title</name><value><string>${escapeXml(post.title)}</string></value></member>
      <member><name>post_content</name><value><string>${escapeXml(post.content)}</string></value></member>
      <member><name>post_status</name><value><string>${post.status}</string></value></member>
      <member><name>post_type</name><value><string>post</string></value></member>
    </struct></value></param>
  </params>
</methodCall>`

  const endpoint = config.url.replace(/\/$/, '') + '/xmlrpc.php'
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/xml' },
    body: xml,
  })

  if (!response.ok) throw new Error(`WordPress XML-RPC failed: ${response.status}`)

  const text = await response.text()
  const idMatch = text.match(/<string>(\d+)<\/string>/)
  if (!idMatch) throw new Error('Failed to parse WordPress post ID from XML-RPC response')

  const postId = idMatch[1]
  const postUrl = `${config.url.replace(/\/$/, '')}/?p=${postId}`

  return { postId, postUrl }
}
