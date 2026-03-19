import styles from './ErrorMessage.module.css';

export default function ErrorMessage({ error, message }) {
  if (!error && !message) return null;

  const messages = [];
  if (message) {
    messages.push(message);
  } else if (error?.errors?.length) {
    error.errors.forEach((e) => messages.push(e.message));
  } else if (error?.message) {
    messages.push(error.message);
  } else {
    messages.push('Something went wrong. Please try again.');
  }

  return (
    <div className={styles.error} role="alert">
      {messages.map((msg, i) => (
        <p key={i}>{msg}</p>
      ))}
    </div>
  );
}
