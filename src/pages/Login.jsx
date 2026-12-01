import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import styles from "../styles/loginStyles";

import { auth, db } from "../firebase";

import {
    signInWithEmailAndPassword
} from "firebase/auth";

import {
    doc,
    getDoc
} from "firebase/firestore";

function Login() {

    const [email, setEmail] = useState("");
    const [sifre, setSifre] = useState("");

    const navigate = useNavigate();

    const girisYap = async (e) => {

        e.preventDefault();

        if (!email || !sifre) {

            alert("Bilgileri doldurun");
            return;

        }

        try {

            // Firebase Authentication giriş
            const userCredential =
                await signInWithEmailAndPassword(
                    auth,
                    email,
                    sifre
                );

            // Firestore'dan kullanıcı bilgisi
            const kullaniciRef = doc(
                db,
                "kullanicilar",
                userCredential.user.uid
            );

            const kullaniciSnap = await getDoc(
                kullaniciRef
            );

            if (!kullaniciSnap.exists()) {

                alert("Kullanıcı bilgisi bulunamadı.");
                return;

            }

            const kullanici = kullaniciSnap.data();

            alert("Giriş başarılı");

            // Role göre yönlendirme
            if (kullanici.role === "admin") {

                navigate("/admin");

            } else {

                navigate("/anasayfa");

            }

        } catch (error) {

            console.error(error);

            alert("Email veya şifre hatalı");

        }

    };

    return (

        <div style={styles.container}>

            <h1 style={styles.title}>
                🛒 E-Ticaret Sitesi
            </h1>

            <div style={styles.card}>

                <h2 style={styles.subtitle}>
                    Giriş Yap
                </h2>

                <form onSubmit={girisYap}>

                    <input
                        type="email"
                        placeholder="Email"
                        style={styles.input}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                    />

                    <input
                        type="password"
                        placeholder="Şifre"
                        style={styles.input}
                        onChange={(e) =>
                            setSifre(e.target.value)
                        }
                    />

                    <button
                        type="submit"
                        style={styles.button}
                    >
                        Giriş Yap
                    </button>

                </form>

                <p style={{ marginTop: "15px" }}>

                    Hesabın yok mu?{" "}

                    <Link
                        to="/register"
                        style={styles.link}
                    >
                        Kayıt Ol
                    </Link>

                </p>

            </div>

        </div>

    );

}

export default Login;