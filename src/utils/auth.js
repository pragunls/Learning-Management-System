/**
 * Retrieves the user's session token and constructs an Authorization header.
 * @returns {object} An object containing the Authorization header or an empty object if no token is found.
 */
export const getAuthHeader = () => {
  const sessionString = localStorage.getItem('user_session') || sessionStorage.getItem('user_session');
  
  if (sessionString) {
    try {
      const session = JSON.parse(sessionString);
      if (session.access_token) {
        return {
          'Authorization': `Bearer ${session.access_token}`,
        };
      }
    } catch (error) {
      console.error("Error parsing user session:", error);
    }
  }
  
  return {};
};
