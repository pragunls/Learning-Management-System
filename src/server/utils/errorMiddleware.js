const errorMiddleware = (err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "An unexpected server error occurred." });
};

export default errorMiddleware;