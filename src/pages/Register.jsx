import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import styles from "../styles/loginStyles";

import { auth, db } from "../firebase";

import {
    createUserWithEmailAndPassword
} from "firebase/auth";

import {
    doc,
    setDoc
} from "firebase/firestore";

function Register() {

    // 6.GÜN - Kullanıcının profilinde gösterilecek kullanıcı adını tutar.
    const [kullaniciAdi, setKullaniciAdi] = useState("");

    const [email, setEmail] = useState("");

    // 6.GÜN - Kullanıcının profilinde gösterilecek telefon numarasını tutar.
    const [telefonNumarasi, setTelefonNumarasi] = useState("");

    const [sifre, setSifre] = useState("");
    const [sifreTekrar, setSifreTekrar] = useState("");

    const navigate = useNavigate();

    const kayitOl = async (e) => {

        e.preventDefault();

        // 6.GÜN - Yeni eklenen kullanıcı adı ve telefon alanlarının boş bırakılmasını engeller.
        if (
            !kullaniciAdi ||
            !email ||
            !telefonNumarasi ||
            !sifre ||
            !sifreTekrar
        ) {

            alert("Bilgileri doldurun");
            return;

        }

        if (sifre !== sifreTekrar) {

            alert("Şifreler aynı değil");
            return;

        }

        try {

            // Firebase Authentication kayıt
            const userCredential =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    sifre
                );

            // 6.GÜN - Kullanıcı adı ve telefon numarası profil alanında kullanılmak için Firestore'a kaydedilir.
            await setDoc(
                doc(
                    db,
                    "kullanicilar",
                    userCredential.user.uid
                ),
                {
                    kullaniciAdi: kullaniciAdi,
                    email: email,
                    telefonNumarasi: telefonNumarasi,
                    role: "user",
                    createdAt: new Date()
                }
            );

            alert("Kayıt başarılı");

            navigate("/");

        } catch (error) {

            console.error("Kayıt hatası:", error);

            alert(error.message);

        }

    };

    return (

        <div style={styles.container}>

            <h1 style={styles.title}>
                🛒 E-Ticaret Sitesi
            </h1>

            <div style={styles.card}>

                <h2 style={styles.subtitle}>
                    Kayıt Ol
                </h2>

                <form onSubmit={kayitOl}>

                    {/* 6.GÜN - Kullanıcının profilinde gösterilecek kullanıcı adını alır. */}
                    <input
                        type="text"
                        placeholder="Kullanıcı Adı"
                        value={kullaniciAdi}
                        style={styles.input}
                        onChange={(e) =>
                            setKullaniciAdi(e.target.value)
                        }
                    />

                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        style={styles.input}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                    />

                    {/* 6.GÜN - Kullanıcının profilinde gösterilecek telefon numarasını alır. */}
                    <input
                        type="tel"
                        placeholder="Telefon Numarası"
                        value={telefonNumarasi}
                        style={styles.input}
                        onChange={(e) =>
                            setTelefonNumarasi(e.target.value)
                        }
                    />

                    <input
                        type="password"
                        placeholder="Şifre"
                        value={sifre}
                        style={styles.input}
                        onChange={(e) =>
                            setSifre(e.target.value)
                        }
                    />

                    <input
                        type="password"
                        placeholder="Şifre Tekrar"
                        value={sifreTekrar}
                        style={styles.input}
                        onChange={(e) =>
                            setSifreTekrar(e.target.value)
                        }
                    />

                    <button
                        type="submit"
                        style={styles.button}
                    >
                        Kayıt Ol
                    </button>

                </form>

                <p style={{ marginTop: "15px" }}>
                    Hesabın var mı?{" "}

                    <Link
                        to="/"
                        style={styles.link}
                    >
                        Giriş Yap
                    </Link>
                </p>

            </div>

        </div>

    );

}

export default Register;