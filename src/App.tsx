import { useState } from "react";
import Landing from "./landing/landing";
import Host from "./booth/Host";
import Guest from "./booth/Guest";

function App() {
  const [started, setStarted] = useState(false);
  // Partner B arrives through the share link: ?s=<session id>
  const sessionId = new URLSearchParams(location.search).get("s");

  if (sessionId !== null) return <Guest id={sessionId} />;
  if (started) return <Host />;
  return <Landing onStart={() => setStarted(true)} />;
}

export default App;
