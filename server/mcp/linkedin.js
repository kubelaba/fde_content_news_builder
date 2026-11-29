/**
 * PLACEHOLDER — LinkedIn MCP integration.
 *
 * Wire this to your LinkedIn MCP server later. Expected shape:
 *   const client = await connectMcp(process.env.LINKEDIN_MCP_URL);
 *   return client.callTool('create_post', { text: post.content });
 */
export async function publishToLinkedIn(post) {
  return {
    ok: false,
    status: 'not_configured',
    message: 'LinkedIn MCP not connected yet. Copy the post or wire server/mcp/linkedin.js.',
    preview: post,
  };
}
