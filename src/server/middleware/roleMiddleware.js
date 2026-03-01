
const checkRole = (roles) => {
    return (req, res, next) => {
        const userRole = req.user?.role;

        if (userRole && roles.includes(userRole)) {
            next();
        } else {
            res.status(403).json({ message: 'Forbidden: You do not have the required role.' });
        }
    };
};

const ROLES = {
    STUDENT: 'student',
    TEACHER: 'teacher',
    SUPERADMIN: 'superadmin'
};

export { checkRole, ROLES };
