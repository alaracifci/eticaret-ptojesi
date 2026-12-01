import {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    collection,
    doc,
    getDoc,
    getDocs
} from "firebase/firestore";

import {
    onAuthStateChanged,
    signOut
} from "firebase/auth";

import {
    auth,
    db
} from "../firebase";

import {
    addFavorite,
    getFavorites,
    getRatings,
    removeFavorite,
    removeRating,
    saveRating
} from "../services/favoriteService";

function Anasayfa() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);

    const [isAdmin, setIsAdmin] =
        useState(false);

    const [profilAcik, setProfilAcik] =
        useState(false);

    // 6.GÜN - Profil menüsünde gösterilecek kullanıcı bilgilerini tutar.
    const [
        kullaniciBilgisi,
        setKullaniciBilgisi
    ] = useState(null);

    // 3.GÜN - Firestore'dan getirilen ürünleri tutar.
    const [urunler, setUrunler] =
        useState([]);

    const [aramaMetni, setAramaMetni] =
        useState("");

    const [kategori, setKategori] =
        useState("Tümü");

    // 6.GÜN - Kullanıcının favoriye eklediği ürünlerin kimliklerini tutar.
    const [
        favoriUrunIdleri,
        setFavoriUrunIdleri
    ] = useState([]);

    // 6.GÜN - Kullanıcının ürünlere verdiği yıldız puanlarını tutar.
    const [puanlar, setPuanlar] =
        useState({});

    // 6.GÜN - Ekranda gösterilen kampanyanın sırasını tutar.
    const [
        kampanyaIndex,
        setKampanyaIndex
    ] = useState(0);

    const kategoriler = [
        "Tümü",
        "Elbise",
        "Etek",
        "Pantolon",
        "Tişört",
        "Gömlek",
        "Ceket"
    ];

    // 6.GÜN - Ana sayfanın üst kısmında gösterilecek kampanyaları tutar.
    const kampanyalar = [
        {
            baslik:
                "Yeni Sezon Ürünleri",
            aciklama:
                "Tarzını yansıtan yeni koleksiyonları keşfet."
        },
        {
            baslik:
                "5000 TL Üzeri Ücretsiz Kargo",
            aciklama:
                "Sepetini tamamla, kargo ücreti ödeme."
        },
        {
            baslik:
                "Seçili Ürünlerde %30 İndirim",
            aciklama:
                "Pastel sezon ürünlerindeki fırsatları kaçırma."
        },
        {
            baslik:
                "Favorilerini Kaydet",
            aciklama:
                "Beğendiğin ürünleri kalbe dokunarak sakla."
        }
    ];

    // 3.GÜN - Firestore'daki ürünler koleksiyonunda bulunan bütün ürünleri getirir.
    const urunleriGetir = async () => {
        try {
            const querySnapshot =
                await getDocs(
                    collection(
                        db,
                        "urunler"
                    )
                );

            // 3.GÜN - Firestore belge kimliğini ürünün id bilgisi olarak ekler.
            const gelenUrunler =
                querySnapshot.docs.map(
                    (document) => ({
                        id: document.id,
                        ...document.data()
                    })
                );

            setUrunler(gelenUrunler);
        } catch (error) {
            console.error(
                "Ürünleri getirme hatası:",
                error
            );

            alert(
                "Ürünler getirilirken bir hata oluştu."
            );
        }
    };

    // 6.GÜN - Kullanıcının favorilerini ve verdiği puanları Firebase'den getirir.
    const favorileriVePuanlariGetir =
        async () => {
            try {
                const favorites =
                    await getFavorites();

                setFavoriUrunIdleri(
                    favorites.map(
                        (product) =>
                            product.id
                    )
                );

                const ratings =
                    await getRatings();

                setPuanlar(ratings);
            } catch (error) {
                console.error(
                    "Favori ve puan getirme hatası:",
                    error
                );
            }
        };

    // 5.GÜN - Kullanıcı giriş yaptıktan sonra rol ve profil bilgilerini kontrol eder.
    useEffect(() => {
        const unsubscribe =
            onAuthStateChanged(
                auth,
                async (currentUser) => {
                    setUser(currentUser);
                    setIsAdmin(false);
                    setKullaniciBilgisi(
                        null
                    );

                    if (!currentUser) {
                        navigate("/");
                        return;
                    }

                    try {
                        const kullaniciReferansi =
                            doc(
                                db,
                                "kullanicilar",
                                currentUser.uid
                            );

                        const kullaniciSnapshot =
                            await getDoc(
                                kullaniciReferansi
                            );

                        if (
                            kullaniciSnapshot.exists()
                        ) {
                            const bilgiler =
                                kullaniciSnapshot.data();

                            // 6.GÜN - Kullanıcı bilgilerini profil bölümünde göstermek için tutar.
                            setKullaniciBilgisi(
                                bilgiler
                            );

                            setIsAdmin(
                                bilgiler.role ===
                                "admin"
                            );
                        }

                        await favorileriVePuanlariGetir();
                    } catch (error) {
                        console.error(
                            "Kullanıcı bilgisi kontrol hatası:",
                            error
                        );

                        setIsAdmin(false);
                    }
                }
            );

        urunleriGetir();

        return () => unsubscribe();
    }, [navigate]);

    // 6.GÜN - Kampanyaların 5 saniyede bir otomatik değişmesini sağlar.

    useEffect(() => {
        const interval = setInterval(() => {
            setKampanyaIndex(
                (currentIndex) =>
                    (currentIndex + 1) % 4
            );
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    const cikisYap = async () => {
        try {
            await signOut(auth);

            navigate("/");
        } catch (error) {
            console.error(
                "Çıkış yapma hatası:",
                error
            );

            alert(
                "Çıkış yapılırken bir hata oluştu."
            );
        }
    };

    // 6.GÜN - Bir önceki kampanyayı göstermek için kullanılır.
    const oncekiKampanya = () => {
        setKampanyaIndex(
            (currentIndex) =>
                currentIndex === 0
                    ? kampanyalar.length - 1
                    : currentIndex - 1
        );
    };

    // 6.GÜN - Bir sonraki kampanyayı göstermek için kullanılır.
    const sonrakiKampanya = () => {
        setKampanyaIndex(
            (currentIndex) =>
                (
                    currentIndex + 1
                ) %
                kampanyalar.length
        );
    };

    // 6.GÜN - Ürünü favorilere ekler veya favorilerden kaldırır.
    const favoriDegistir = async (
        event,
        urun
    ) => {
        event.stopPropagation();

        try {
            const favorideMi =
                favoriUrunIdleri.includes(
                    urun.id
                );

            if (favorideMi) {
                await removeFavorite(
                    urun.id
                );

                setFavoriUrunIdleri(
                    (
                        currentFavorites
                    ) =>
                        currentFavorites.filter(
                            (id) =>
                                id !==
                                urun.id
                        )
                );
            } else {
                await addFavorite(urun);

                setFavoriUrunIdleri(
                    (
                        currentFavorites
                    ) => [
                            ...currentFavorites,
                            urun.id
                        ]
                );
            }
        } catch (error) {
            console.error(
                "Favori işlemi hatası:",
                error
            );

            alert(
                "Favori işlemi sırasında bir hata oluştu."
            );
        }
    };

    // 6.GÜN - Kullanıcının ürüne verdiği 1 ile 5 arasındaki puanı kaydeder.
    const puanVer = async (
        event,
        urunId,
        puan
    ) => {
        event.stopPropagation();

        try {
            await saveRating(
                urunId,
                puan
            );

            setPuanlar(
                (currentRatings) => ({
                    ...currentRatings,
                    [urunId]: puan
                })
            );
        } catch (error) {
            console.error(
                "Puan verme hatası:",
                error
            );

            alert(
                "Puan kaydedilirken bir hata oluştu."
            );
        }
    };

    // 6.GÜN - Kullanıcının daha önce verdiği puanı kaldırır.
    const puaniKaldir = async (
        event,
        urunId
    ) => {
        event.stopPropagation();

        try {
            await removeRating(
                urunId
            );

            setPuanlar(
                (currentRatings) => {
                    const yeniPuanlar = {
                        ...currentRatings
                    };

                    delete yeniPuanlar[
                        urunId
                    ];

                    return yeniPuanlar;
                }
            );
        } catch (error) {
            console.error(
                "Puan kaldırma hatası:",
                error
            );

            alert(
                "Puan kaldırılırken bir hata oluştu."
            );
        }
    };

    // 3.GÜN - Ürünleri arama metnine ve kategoriye göre filtreler.
    const filtreliUrunler =
        urunler.filter((urun) => {
            const aramaKontrol =
                urun.isim
                    ?.toLowerCase()
                    .includes(
                        aramaMetni.toLowerCase()
                    );

            const kategoriKontrol =
                kategori === "Tümü" ||
                urun.kategori ===
                kategori;

            return (
                aramaKontrol &&
                kategoriKontrol
            );
        });

    return (
        <div style={pageStyle}>
            <nav style={navbarStyle}>
                <h2
                    onClick={() =>
                        navigate(
                            "/anasayfa"
                        )
                    }
                    style={logoStyle}
                >
                    🛍️ ModaShop
                </h2>

                <input
                    type="text"
                    placeholder="Ürün ara..."
                    value={aramaMetni}
                    onChange={(event) =>
                        setAramaMetni(
                            event.target.value
                        )
                    }
                    style={
                        searchInputStyle
                    }
                />

                <div
                    style={
                        navbarButtonsStyle
                    }
                >
                    {isAdmin && (
                        <button
                            onClick={() =>
                                navigate(
                                    "/admin"
                                )
                            }
                            style={
                                adminButtonStyle
                            }
                        >
                            ⚙️ Admin Paneli
                        </button>
                    )}

                    <button
                        onClick={() =>
                            navigate("/cart")
                        }
                        style={
                            cartButtonStyle
                        }
                    >
                        🛒 Sepet
                    </button>

                    <button
                        onClick={() =>
                            navigate(
                                "/orders"
                            )
                        }
                        style={
                            ordersButtonStyle
                        }
                    >
                        📦 Siparişlerim
                    </button>

                    {/* 6.GÜN - Favoriler sayfasına gitmek için kullanılır. */}
                    <button
                        onClick={() =>
                            navigate(
                                "/favorites"
                            )
                        }
                        style={
                            favoritesButtonStyle
                        }
                    >
                        ❤️ Favoriler
                    </button>

                    <button
                        onClick={() =>
                            setProfilAcik(
                                !profilAcik
                            )
                        }
                        style={
                            profileButtonStyle
                        }
                    >
                        👤 Profil
                    </button>
                </div>

                {profilAcik && (
                    <div
                        style={
                            profileMenuStyle
                        }
                    >
                        {/* 6.GÜN - Kullanıcının kayıt sırasında girdiği kullanıcı adını gösterir. */}
                        <p
                            style={
                                profileInformationStyle
                            }
                        >
                            <strong>
                                Kullanıcı Adı:
                            </strong>

                            <br />

                            {kullaniciBilgisi?.kullaniciAdi ||
                                "Bilgi yok"}
                        </p>

                        <p
                            style={
                                profileInformationStyle
                            }
                        >
                            <strong>
                                Email:
                            </strong>

                            <br />

                            {user?.email}
                        </p>

                        {/* 6.GÜN - Kullanıcının kayıt sırasında girdiği telefon numarasını gösterir. */}
                        <p
                            style={
                                profileInformationStyle
                            }
                        >
                            <strong>
                                Telefon:
                            </strong>

                            <br />

                            {kullaniciBilgisi?.telefonNumarasi ||
                                "Bilgi yok"}
                        </p>

                        {isAdmin && (
                            <button
                                onClick={() =>
                                    navigate(
                                        "/admin"
                                    )
                                }
                                style={
                                    profileAdminButtonStyle
                                }
                            >
                                ⚙️ Admin Paneline Git
                            </button>
                        )}

                        <button
                            onClick={cikisYap}
                            style={
                                signOutButtonStyle
                            }
                        >
                            Çıkış Yap
                        </button>
                    </div>
                )}
            </nav>

            {/* 6.GÜN - Kampanyaları otomatik ve butonlarla değişen alanda gösterir. */}
            <section style={bannerStyle}>
                <button
                    onClick={
                        oncekiKampanya
                    }
                    style={
                        sliderButtonStyle
                    }
                >
                    ❮
                </button>

                <div style={bannerTextStyle}>
                    <h1>
                        {
                            kampanyalar[
                                kampanyaIndex
                            ].baslik
                        }
                    </h1>

                    <p>
                        {
                            kampanyalar[
                                kampanyaIndex
                            ].aciklama
                        }
                    </p>

                    <div
                        style={
                            sliderDotsStyle
                        }
                    >
                        {kampanyalar.map(
                            (
                                kampanya,
                                index
                            ) => (
                                <button
                                    key={
                                        index
                                    }
                                    onClick={() =>
                                        setKampanyaIndex(
                                            index
                                        )
                                    }
                                    style={{
                                        ...sliderDotStyle,
                                        background:
                                            kampanyaIndex ===
                                                index
                                                ? "#a94f73"
                                                : "#f4b8ce"
                                    }}
                                    aria-label={
                                        kampanya.baslik
                                    }
                                />
                            )
                        )}
                    </div>
                </div>

                <button
                    onClick={
                        sonrakiKampanya
                    }
                    style={
                        sliderButtonStyle
                    }
                >
                    ❯
                </button>
            </section>

            <div style={categoriesStyle}>
                {kategoriler.map(
                    (item) => (
                        <button
                            key={item}
                            onClick={() =>
                                setKategori(
                                    item
                                )
                            }
                            style={{
                                ...categoryButtonStyle,
                                background:
                                    kategori ===
                                        item
                                        ? "#d98eac"
                                        : "#f8e4ec",
                                color:
                                    kategori ===
                                        item
                                        ? "#fff"
                                        : "#5c3042"
                            }}
                        >
                            {item}
                        </button>
                    )
                )}
            </div>

            <div
                style={productsGridStyle}
            >
                {filtreliUrunler.map(
                    (urun) => {
                        const favorideMi =
                            favoriUrunIdleri.includes(
                                urun.id
                            );

                        const verilenPuan =
                            puanlar[
                            urun.id
                            ] || 0;

                        return (
                            <div
                                key={urun.id}
                                onClick={() =>
                                    navigate(
                                        `/product/${urun.id}`
                                    )
                                }
                                style={
                                    productCardStyle
                                }
                            >
                                {/* 6.GÜN - Kalp ikonuyla ürünü favorilere ekler veya kaldırır. */}
                                <button
                                    onClick={(
                                        event
                                    ) =>
                                        favoriDegistir(
                                            event,
                                            urun
                                        )
                                    }
                                    style={{
                                        ...favoriteHeartStyle,
                                        color: favorideMi
                                            ? "#d94f7d"
                                            : "#999"
                                    }}
                                    title={
                                        favorideMi
                                            ? "Favorilerden kaldır"
                                            : "Favorilere ekle"
                                    }
                                >
                                    {favorideMi
                                        ? "♥"
                                        : "♡"}
                                </button>

                                <img
                                    src={
                                        urun.resim
                                    }
                                    alt={
                                        urun.isim
                                    }
                                    style={
                                        productImageStyle
                                    }
                                />

                                <h3>
                                    {urun.isim}
                                </h3>

                                <p
                                    style={
                                        productCategoryStyle
                                    }
                                >
                                    {
                                        urun.kategori
                                    }
                                </p>

                                <p
                                    style={
                                        productPriceStyle
                                    }
                                >
                                    {Number(
                                        urun.fiyat
                                    ).toLocaleString(
                                        "tr-TR"
                                    )}{" "}
                                    TL
                                </p>

                                <div
                                    style={
                                        detailTextStyle
                                    }
                                >
                                    Ürünü incelemek için tıklayın
                                </div>

                                {/* 6.GÜN - Kullanıcının ürüne 1 ile 5 arasında puan vermesini sağlar. */}
                                <div
                                    style={
                                        ratingContainerStyle
                                    }
                                    onClick={(
                                        event
                                    ) =>
                                        event.stopPropagation()
                                    }
                                >
                                    <div
                                        style={
                                            starsStyle
                                        }
                                    >
                                        {[
                                            1,
                                            2,
                                            3,
                                            4,
                                            5
                                        ].map(
                                            (
                                                puan
                                            ) => (
                                                <button
                                                    key={
                                                        puan
                                                    }
                                                    onClick={(
                                                        event
                                                    ) =>
                                                        puanVer(
                                                            event,
                                                            urun.id,
                                                            puan
                                                        )
                                                    }
                                                    style={{
                                                        ...ratingStarStyle,
                                                        color:
                                                            puan <=
                                                                verilenPuan
                                                                ? "#f4b400"
                                                                : "#ccc"
                                                    }}
                                                    title={`${puan} puan ver`}
                                                >
                                                    ★
                                                </button>
                                            )
                                        )}
                                    </div>

                                    {/* 6.GÜN - Kullanıcının verdiği puandan vazgeçmesini sağlar. */}
                                    {verilenPuan >
                                        0 && (
                                            <button
                                                onClick={(
                                                    event
                                                ) =>
                                                    puaniKaldir(
                                                        event,
                                                        urun.id
                                                    )
                                                }
                                                style={
                                                    removeRatingButtonStyle
                                                }
                                                title="Verilen puanı kaldır"
                                            >
                                                ↺
                                            </button>
                                        )}
                                </div>
                            </div>
                        );
                    }
                )}
            </div>

            {filtreliUrunler.length ===
                0 && (
                    <div
                        style={
                            emptyProductsStyle
                        }
                    >
                        Aradığınız kriterlere uygun ürün bulunamadı.
                    </div>
                )}

            <section style={campaignStyle}>
                <h2>
                    💗 Favori Ürünlerini Kaydet
                </h2>

                <p>
                    Beğendiğin ürünleri kalp simgesine tıklayarak daha sonra inceleyebilirsin.
                </p>
            </section>
        </div>
    );
}

const pageStyle = {
    minHeight: "100vh",
    background: "#ffffff"
};

const navbarStyle = {
    minHeight: "70px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    padding: "10px 50px",
    background: "#ffffff",
    boxShadow:
        "0 2px 10px rgba(0,0,0,0.08)",
    position: "relative",
    flexWrap: "wrap"
};

const logoStyle = {
    cursor: "pointer",
    margin: 0,
    color: "#a94f73"
};

const searchInputStyle = {
    width: "300px",
    padding: "12px",
    borderRadius: "20px",
    border:
        "1px solid #e7b6c8",
    outline: "none",
    boxSizing: "border-box"
};

const navbarButtonsStyle = {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap"
};

const adminButtonStyle = {
    background: "#111",
    color: "#fff",
    border: "none",
    padding: "12px 18px",
    borderRadius: "20px",
    cursor: "pointer"
};

const cartButtonStyle = {
    background: "#5c3042",
    color: "#fff",
    border: "none",
    padding: "12px 20px",
    borderRadius: "20px",
    cursor: "pointer"
};

const ordersButtonStyle = {
    background: "#ffd6e5",
    color: "#5c3042",
    border: "none",
    padding: "12px 20px",
    borderRadius: "20px",
    cursor: "pointer"
};

// 6.GÜN - Favoriler butonunun pastel görünümünü belirler.
const favoritesButtonStyle = {
    background: "#f4b8ce",
    color: "#5c3042",
    border: "none",
    padding: "12px 20px",
    borderRadius: "20px",
    cursor: "pointer"
};

const profileButtonStyle = {
    background: "#f1e6eb",
    color: "#5c3042",
    border: "none",
    padding: "12px 20px",
    borderRadius: "20px",
    cursor: "pointer"
};

const profileMenuStyle = {
    position: "absolute",
    top: "80px",
    right: "50px",
    minWidth: "240px",
    background: "#fff",
    padding: "18px",
    borderRadius: "12px",
    boxShadow:
        "0 5px 20px rgba(0,0,0,0.15)",
    zIndex: 20
};

// 6.GÜN - Profil bilgilerinin düzenli görünmesini sağlar.
const profileInformationStyle = {
    wordBreak: "break-word",
    marginTop: 0,
    marginBottom: "15px",
    paddingBottom: "10px",
    borderBottom:
        "1px solid #f1d7e1",
    color: "#5c3042"
};

const profileAdminButtonStyle = {
    width: "100%",
    marginBottom: "10px",
    background: "#ffd6e5",
    color: "#000",
    border: "none",
    padding: "10px",
    borderRadius: "8px",
    cursor: "pointer"
};

const signOutButtonStyle = {
    width: "100%",
    background: "#5c3042",
    color: "#fff",
    border: "none",
    padding: "10px",
    borderRadius: "8px",
    cursor: "pointer"
};

// 6.GÜN - Hareketli kampanya alanının pastel görünümünü belirler.
const bannerStyle = {
    margin: "30px",
    minHeight: "180px",
    background:
        "linear-gradient(135deg, #ffd6e5, #f4bfd3)",
    padding: "30px",
    borderRadius: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    textAlign: "center",
    boxSizing: "border-box",
    overflow: "hidden"
};

const bannerTextStyle = {
    flex: 1,
    color: "#5c3042",
    padding: "0 20px"
};

const sliderButtonStyle = {
    background:
        "rgba(255,255,255,0.75)",
    color: "#a94f73",
    border: "none",
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    cursor: "pointer",
    fontSize: "20px"
};

const sliderDotsStyle = {
    display: "flex",
    justifyContent: "center",
    gap: "8px",
    marginTop: "20px"
};

const sliderDotStyle = {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    border: "none",
    padding: 0,
    cursor: "pointer"
};

const categoriesStyle = {
    display: "flex",
    justifyContent: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "30px",
    padding: "0 20px"
};

const categoryButtonStyle = {
    padding: "10px 20px",
    borderRadius: "20px",
    border: "none",
    cursor: "pointer"
};

// 6.GÜN - Ürün sayısı az olduğunda kartların genişlemesini engeller.
const productsGridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fill, 260px)",
    justifyContent: "center",
    gap: "25px",
    padding: "0 50px"
};

const productCardStyle = {
    position: "relative",
    width: "260px",
    minHeight: "455px",
    background: "#fff",
    borderRadius: "20px",
    boxShadow:
        "0 5px 15px rgba(0,0,0,0.1)",
    padding: "20px",
    cursor: "pointer",
    transition: "0.2s ease",
    boxSizing: "border-box"
};

// 6.GÜN - Favori kalbinin ürün görselinin sol üstünde görünmesini sağlar.
const favoriteHeartStyle = {
    position: "absolute",
    top: "28px",
    left: "28px",
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    border: "none",
    background:
        "rgba(255,255,255,0.9)",
    cursor: "pointer",
    fontSize: "28px",
    lineHeight: "42px",
    padding: 0,
    zIndex: 5,
    boxShadow:
        "0 3px 10px rgba(0,0,0,0.15)"
};

const productImageStyle = {
    width: "100%",
    height: "220px",
    objectFit: "cover",
    borderRadius: "15px"
};

const productCategoryStyle = {
    color: "#777",
    marginBottom: "8px"
};

const productPriceStyle = {
    fontWeight: "bold",
    fontSize: "18px",
    color: "#5c3042"
};

const detailTextStyle = {
    marginTop: "15px",
    padding: "10px",
    background: "#fae9ef",
    borderRadius: "10px",
    textAlign: "center",
    color: "#6c4656",
    fontSize: "14px"
};

// 6.GÜN - Yıldızları ve puan kaldırma ikonunu yan yana gösterir.
const ratingContainerStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    marginTop: "12px"
};

const starsStyle = {
    display: "flex",
    justifyContent: "center",
    gap: "4px"
};

const ratingStarStyle = {
    background: "transparent",
    border: "none",
    padding: "2px",
    cursor: "pointer",
    fontSize: "25px"
};

// 6.GÜN - Kullanıcının verdiği puanı kaldıran ikonun görünümünü belirler.
const removeRatingButtonStyle = {
    width: "30px",
    height: "30px",
    padding: 0,
    background: "#f8e4ec",
    color: "#a94f73",
    border: "none",
    borderRadius: "50%",
    cursor: "pointer",
    fontSize: "18px",
    fontWeight: "bold"
};

const emptyProductsStyle = {
    margin: "30px 50px",
    padding: "35px",
    background: "#fae9ef",
    borderRadius: "15px",
    textAlign: "center",
    color: "#5c3042"
};

const campaignStyle = {
    marginTop: "50px",
    background: "#ffd6e5",
    color: "#5c3042",
    padding: "40px",
    textAlign: "center"
};

export default Anasayfa;