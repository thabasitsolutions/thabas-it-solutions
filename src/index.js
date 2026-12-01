export default {
    async fetch(request, env) {

        const url = new URL(request.url);

        // Backend health check
        if (url.pathname === "/api/health") {
            return Response.json({
                status: "success",
                message: "THABA'S IT Solutions backend is running."
            });
        }

        // Handle unknown API routes
        if (url.pathname.startsWith("/api/")) {
            return Response.json({
                status: "error",
                message: "API endpoint not found."
            }, {
                status: 404
            });
        }

        // Serve frontend files
        return env.ASSETS.fetch(request);
    }
};
