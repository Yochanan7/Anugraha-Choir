import BackButton from '../components/BackButton.jsx'

export default function NotFoundPage({
  backTo = '/',
  backLabel = 'Back to Home',
  message = 'This page could not be found.',
}) {
  return (
    <main className="reading-layout">
      <BackButton to={backTo}>{backLabel}</BackButton>
      <h1 tabIndex={-1}>Page not found</h1>
      <p>{message}</p>
    </main>
  )
}
