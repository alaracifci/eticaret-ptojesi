import {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    onAuthStateChanged
} from "firebase/auth";

import {
    auth
} from "../firebase";

import {
    getFavorites,
    removeFavorite
} from "../services/favoriteService";

function Favorites() {
    const navigate = useNavigate();

    // 6.GÜN - Kullanıcının favoriye eklediği ürünleri tutar.
    const [
        favorites,
        setFavorites
    ] = useState([]);

    // 6.GÜN - Favorilerin yüklenme durumunu tutar.
    const [
        loading,
        setLoading
    ] = useState(true);

    // 6.GÜN - Firestore'daki favori ürünleri getirir.
    const loadFavorites = async () => {
        try {
            const data =
                await getFavorites();

            setFavorites(data);
        } catch (error) {
            console.error(
                "Favorileri getirme hatası:",
                error
            );

            alert(
                "Favoriler getirilirken bir hata oluştu."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const unsubscribe =
            onAuthStateChanged(
                auth,
                async (currentUser) => {
                    if (!currentUser) {
                        navigate("/");
                        return;
                    }

                    await loadFavorites();
                }
            );

        return () => unsubscribe();
    }, [navigate]);

    // 6.GÜN - Seçilen ürünü favorilerden kaldırır ve listeyi yeniler.
    const handleRemoveFavorite =
        async (productId) => {
            try {
                await removeFavorite(
                    productId
                );

                await loadFavorites();
            } catch (error) {
                console.error(
                    "Favoriden kaldırma hatası:",
                    error
                );

                alert(
                    "Ürün favorilerden kaldırılamadı."
                );
            }
        };

    return (
        <div style={pageStyle}>
            <button
                style={backButtonStyle}
                onClick={() =>
                    navigate("/anasayfa")
                }
            >
                ← Ana Sayfaya Dön
            </button>

            <h1 style={titleStyle}>
                ❤️ Favorilerim
            </h1>

            {loading ? (
                <p style={messageStyle}>
                    Favoriler yükleniyor...
                </p>
            ) : favorites.length === 0 ? (
                <div style={emptyStyle}>
                    <h2>
                        Henüz favori ürününüz yok.
                    </h2>

                    <p>
                        Beğendiğiniz ürünlerin kalp simgesine tıklayabilirsiniz.
                    </p>
                </div>
            ) : (
                <div
                    style={
                        productsGridStyle
                    }
                >
                    {favorites.map(
                        (product) => (
                            <div
                                key={
                                    product.id
                                }
                                style={
                                    productCardStyle
                                }
                            >
                                <img
                                    src={
                                        product.resim
                                    }
                                    alt={
                                        product.isim
                                    }
                                    style={
                                        productImageStyle
                                    }
                                    onClick={() =>
                                        navigate(
                                            `/product/${product.id}`
                                        )
                                    }
                                />

                                <h3>
                                    {
                                        product.isim
                                    }
                                </h3>

                                <p
                                    style={
                                        categoryStyle
                                    }
                                >
                                    {
                                        product.kategori
                                    }
                                </p>

                                <p
                                    style={
                                        priceStyle
                                    }
                                >
                                    {Number(
                                        product.fiyat
                                    ).toLocaleString(
                                        "tr-TR"
                                    )}{" "}
                                    TL
                                </p>

                                <button
                                    style={
                                        detailButtonStyle
                                    }
                                    onClick={() =>
                                        navigate(
                                            `/product/${product.id}`
                                        )
                                    }
                                >
                                    Ürünü İncele
                                </button>

                                <button
                                    style={
                                        removeButtonStyle
                                    }
                                    onClick={() =>
                                        handleRemoveFavorite(
                                            product.id
                                        )
                                    }
                                >
                                    ❤️ Favorilerden Kaldır
                                </button>
                            </div>
                        )
                    )}
                </div>
            )}
        </div>
    );
}

const pageStyle = {
    minHeight: "100vh",
    background: "#ffffff",
    padding: "30px",
    boxSizing: "border-box"
};

const backButtonStyle = {
    background: "#d98eac",
    color: "white",
    border: "none",
    padding: "12px 20px",
    borderRadius: "20px",
    cursor: "pointer"
};

const titleStyle = {
    textAlign: "center",
    color: "#a94f73",
    marginBottom: "30px"
};

const messageStyle = {
    textAlign: "center"
};

const emptyStyle = {
    maxWidth: "600px",
    margin: "40px auto",
    padding: "40px",
    background: "#ffffff",
    borderRadius: "20px",
    textAlign: "center",
    boxShadow:
        "0 5px 15px rgba(0,0,0,0.08)"
};

const productsGridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fill, 260px)",
    justifyContent: "center",
    gap: "25px"
};

const productCardStyle = {
    width: "260px",
    background: "#ffffff",
    borderRadius: "20px",
    boxShadow:
        "0 5px 15px rgba(0,0,0,0.1)",
    padding: "20px",
    boxSizing: "border-box"
};

const productImageStyle = {
    width: "100%",
    height: "220px",
    objectFit: "cover",
    borderRadius: "15px",
    cursor: "pointer"
};

const categoryStyle = {
    color: "#777"
};

const priceStyle = {
    fontWeight: "bold",
    fontSize: "18px"
};

const detailButtonStyle = {
    width: "100%",
    marginBottom: "10px",
    padding: "10px",
    background: "#f8d7e3",
    color: "#5c3042",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer"
};

const removeButtonStyle = {
    width: "100%",
    padding: "10px",
    background: "#d98eac",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer"
};

export default Favorites;