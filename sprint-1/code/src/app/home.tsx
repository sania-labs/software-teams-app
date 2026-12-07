// Home was merged into Welcome (Dr. G's Sprint 1 feedback). Old links to /home land on Welcome.
import { Redirect } from 'expo-router';

export default function Home() {
  return <Redirect href={{ pathname: '/', params: { ready: '1' } }} />;
}
