// Automatically detect correct backend URL

const getServerURL = () => {
  if (process.env.REACT_APP_BACKEND_URL) {
    return process.env.REACT_APP_BACKEND_URL;
  }
  
  const { protocol, hostname } = window.location;

  if (hostname === "localhost") {
    return "http://localhost:8000";
  }

  return `${protocol}//${hostname}:8000`;
};

const server = getServerURL();

export default server;
