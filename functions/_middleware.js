const RETIRED_BLOG_SLUGS = [
  '/blog/lagos-life-game-guide',
  '/blog/jamb-2027-registration-guide-nigeria',
  '/blog/jamb-cbt-centres-in-kano-state-2026',
  '/blog/fully-funded-scholarships-abroad-nigerian-students-2027',
  '/blog/free-online-courses-with-certificates-nigerian-students-2027',
  '/blog/how-to-create-a-school-project-in-nigeria',
];

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const normalizedPath = url.pathname.replace(/\/+$/, '') || '/';

  const isRetired = RETIRED_BLOG_SLUGS.some(
    (slug) => normalizedPath === slug || normalizedPath.startsWith(`${slug}/`)
  );

  if (isRetired) {
    const assetUrl = new URL('/410.html', url.origin);
    const assetRes = await context.env.ASSETS.fetch(new Request(assetUrl));
    return new Response(assetRes.body, {
      status: 410,
      statusText: 'Gone',
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex, follow',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }

  return context.next();
}
