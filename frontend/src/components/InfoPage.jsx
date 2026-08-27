import { Link } from 'react-router-dom';
import './InfoPage.css';

export default function InfoPage({ title, children }) {
  return (
    <div className="info-page">
      <Link to="/" className="info-page__back">← Back to home</Link>
      <h1>{title}</h1>
      <div className="info-page__body">{children}</div>
    </div>
  );
}
