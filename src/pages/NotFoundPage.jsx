import styles from "./AboutPage.module.css";
import { Link } from "react-router-dom";
function NotFoundPage() {
  return (
    <>
      <p>Page Not Found</p>
      <Link to="/">Go back home</Link>
    </>
  );
}

export default NotFoundPage;
