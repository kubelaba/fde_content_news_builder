/**
 * PLACEHOLDER — X/Twitter MCP integration.
 *
 * Wire this to your Twitter MCP server later. Expected shape:
 *   const client = await connectMcp(process.env.TWITTER_MCP_URL);
 *   // post first tweet, then reply-chain the rest for threads
 *   return client.callTool('post_thread', { tweets: post.tweets });
 */
export async function publishToTwitter(post) {
  return {
    ok: false,
    status: 'not_configured',
    message: 'Twitter MCP not connected yet. Copy the thread or wire server/mcp/twitter.js.',
    preview: post,
  };
}
