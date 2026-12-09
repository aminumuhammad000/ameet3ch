const RETIRED_BLOG_SLUGS = [
  '/blog/lagos-life-game-guide',
  '/blog/jamb-2027-registration-guide-nigeria',
  '/blog/jamb-cbt-centres-in-kano-state-2026',
  '/blog/fully-funded-scholarships-abroad-nigerian-students-2027',
  '/blog/free-online-courses-with-certificates-nigerian-students-2027',
  '/blog/how-to-create-a-school-project-in-nigeria',
];

const LEGACY_REDIRECTS = new Map([
  ['/pages/best-ai-automation-developer-kano', '/services/ai-automation'],
  ['/pages/best-ai-automation-developer-kano.html', '/services/ai-automation'],
  ['/pages/best-ai-engineer-kano', '/services/ai-automation'],
  ['/pages/best-ai-engineer-kano.html', '/services/ai-automation'],
  ['/pages/best-chatbot-developer-kano', '/services/ai-automation'],
  ['/pages/best-chatbot-developer-kano.html', '/services/ai-automation'],
  ['/pages/best-machine-learning-engineer-kano', '/services/ai-automation'],
  ['/pages/best-machine-learning-engineer-kano.html', '/services/ai-automation'],
  ['/pages/best-business-website-developer-kano', '/website-design-kano/'],
  ['/pages/best-business-website-developer-kano.html', '/website-design-kano/'],
  ['/pages/best-website-designer-kano', '/website-design-kano/'],
  ['/pages/best-website-designer-kano.html', '/website-design-kano/'],
  ['/pages/best-ui-ux-developer-kano', '/website-design-kano/'],
  ['/pages/best-ui-ux-developer-kano.html', '/website-design-kano/'],
  ['/pages/best-web-developer-kano', '/website-design-kano/'],
  ['/pages/best-web-developer-kano.html', '/website-design-kano/'],
  ['/pages/best-mobile-app-developer-kano', '/mobile-app-development-kano/'],
  ['/pages/best-mobile-app-developer-kano.html', '/mobile-app-development-kano/'],
  ['/pages/best-custom-software-developer-kano', '/custom-web-application-development/'],
  ['/pages/best-custom-software-developer-kano.html', '/custom-web-application-development/'],
  ['/pages/best-ecommerce-developer-kano', '/custom-web-application-development/'],
  ['/pages/best-ecommerce-developer-kano.html', '/custom-web-application-development/'],
  ['/pages/best-full-stack-developer-kano', '/custom-web-application-development/'],
  ['/pages/best-full-stack-developer-kano.html', '/custom-web-application-development/'],
  ['/pages/best-nextjs-developer-kano', '/custom-web-application-development/'],
  ['/pages/best-nextjs-developer-kano.html', '/custom-web-application-development/'],
  ['/pages/best-nodejs-developer-kano', '/custom-web-application-development/'],
  ['/pages/best-nodejs-developer-kano.html', '/custom-web-application-development/'],
  ['/pages/best-react-developer-kano', '/custom-web-application-development/'],
  ['/pages/best-react-developer-kano.html', '/custom-web-application-development/'],
  ['/pages/best-typescript-developer-kano', '/custom-web-application-development/'],
  ['/pages/best-typescript-developer-kano.html', '/custom-web-application-development/'],
  ['/pages/best-api-developer-kano', '/custom-web-application-development/'],
  ['/pages/best-api-developer-kano.html', '/custom-web-application-development/'],
  ['/pages/best-software-developer-kano', '/services/custom-software'],
  ['/pages/best-software-developer-kano.html', '/services/custom-software'],
  ['/pages/best-startup-developer-kano', '/services/custom-software'],
  ['/pages/best-startup-developer-kano.html', '/services/custom-software'],
  ['/pages/best-freelance-developer-kano', '/services/custom-software'],
  ['/pages/best-freelance-developer-kano.html', '/services/custom-software'],
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Enforce HTTPS redirect (only on production domain)
    if (url.protocol === 'http:' && url.hostname === 'ameetechnology.com.ng') {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    const normalizedPath = url.pathname.replace(/\/+$/, '') || '/';

    // 2. Return HTTP 410 Gone for retired blog articles (including nested paths)
    const isRetired = RETIRED_BLOG_SLUGS.some(
      (slug) => normalizedPath === slug || normalizedPath.startsWith(`${slug}/`)
    );
    if (isRetired) {
      const assetUrl = new URL('/410.html', url.origin);
      const assetRes = await env.ASSETS.fetch(new Request(assetUrl));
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

    // 3. Return HTTP 301 for legacy /pages/best-*-kano URLs
    const redirectTarget = LEGACY_REDIRECTS.get(normalizedPath);
    if (redirectTarget) {
      return Response.redirect(new URL(redirectTarget, url.origin).toString(), 301);
    }

    // 4. Serve static assets (including _headers and 404.html handling)
    return env.ASSETS.fetch(request);
  },
};
