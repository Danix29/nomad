import { Navigate } from 'react-router-dom'
import { selectCurrentUser, useUserStore } from '../../application/stores/useUserStore'

export function ResidentRoute({ children }: { children: JSX.Element }): JSX.Element {
  const currentUser = useUserStore(selectCurrentUser)

  if (currentUser?.role !== 'resident') {
    return <Navigate to="/" replace />
  }
  return children
}
