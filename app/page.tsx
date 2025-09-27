import Image from "next/image";
import styles from "./page.module.css";
import Chat from "./components/Chat";

export default function Home() {
  return (
    <html>
      <body>
        <div className={styles.page}>
          <Chat/>
        </div>
      </body>
    </html>
  );
}
