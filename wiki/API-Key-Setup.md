# YouTube API key setup

Outlyr works in demo mode without a key. Live niche scans require YouTube Data API v3.

## Recommended production setup

1. Create or select a Google Cloud project.
2. Enable YouTube Data API v3.
3. Create an API key in Credentials.
4. Restrict the key to YouTube Data API v3.
5. Configure `YOUTUBE_API_KEY` in the server environment.

## Browser key mode

The built-in setup assistant validates a personal browser key with a lightweight `videos.list` call and reports actionable diagnostics. Browser keys are stored only in local storage and are sent to the Outlyr API route for the scan.

## Security rules

Never commit keys. Do not expose a server key in client code. Rotate any key that may have been committed or shared.
