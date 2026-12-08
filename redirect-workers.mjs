const publicOrigin = 'https://larissafreesz.pages.dev';

export default {
  fetch(request) {
    const previous = new URL(request.url);
    const destination = new URL(publicOrigin);
    destination.pathname = previous.pathname;
    destination.search = previous.search;
    return Response.redirect(destination, 301);
  },
};
