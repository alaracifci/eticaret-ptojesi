import {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    signOut
} from "firebase/auth";

import {
    auth
} from "../firebase";

import {
    getAdminDashboardStatistics
} from "../services/adminService";

function AdminDashboard() {
    const navigate = useNavigate();

    const [statistics, setStatistics] = useState({
        productCount: 0,
        orderCount: 0,
        userCount: 0
    });

    const [loading, setLoading] = useState(true);

    // 5.GÜN - Firebase'deki gerçek ürün, sipariş ve kullanıcı sayıları admin paneline getirildi.
    useEffect(() => {
        const loadStatistics = async () => {
            try {
                const data =
                    await getAdminDashboardStatistics();

                setStatistics(data);
            } catch (error) {
                console.error(
                    "Admin paneli istatistik hatası:",
                    error
                );

                alert(
                    "Admin paneli bilgileri getirilirken bir hata oluştu."
                );
            } finally {
                setLoading(false);
            }
        };

        loadStatistics();
    }, []);

    const handleSignOut = async () => {
        try {
            await signOut(auth);

            navigate("/");
        } catch (error) {
            console.error(
                "Çıkış yapma hatası:",
                error
            );

            alert("Çıkış yapılırken bir hata oluştu.");
        }
    };

    return (
        <div style={pageStyle}>
            {/* 5.GÜN - Admin panelinde kullanılacak yönetim menüsü oluşturuldu. */}
            <aside style={sidebarStyle}>
                <h2 style={logoStyle}>
                    🛍 ModaShop
                </h2>

                <hr style={dividerStyle} />

                <button
                    onClick={() => navigate("/admin")}
                    style={menuButtonStyle}
                >
                    📊 Dashboard
                </button>

                <button
                    onClick={() => navigate("/add-product")}
                    style={menuButtonStyle}
                >
                    ➕ Ürün Ekle
                </button>

                {/* 5.GÜN - Ürünleri Gör butonu admin ürün yönetimi sayfasına bağlandı. */}
                <button
                    onClick={() =>
                        navigate("/admin/products")
                    }
                    style={menuButtonStyle}
                >
                    📦 Ürünleri Yönet
                </button>

                {/* 5.GÜN - Admin sipariş yönetimi sayfası sol menüye eklendi. */}
                <button
                    onClick={() =>
                        navigate("/admin/orders")
                    }
                    style={menuButtonStyle}
                >
                    🛒 Siparişler
                </button>

                {/* 5.GÜN - Kayıtlı kullanıcılar sayfası sol menüye eklendi. */}
                <button
                    onClick={() =>
                        navigate("/admin/users")
                    }
                    style={menuButtonStyle}
                >
                    👤 Kullanıcılar
                </button>

                {/* 5.GÜN - Adminin mağaza ana sayfasına dönebilmesi için ayrı buton eklendi. */}
                <button
                    onClick={() =>
                        navigate("/anasayfa")
                    }
                    style={menuButtonStyle}
                >
                    🏠 Mağazaya Git
                </button>

                <button
                    onClick={handleSignOut}
                    style={signOutButtonStyle}
                >
                    🚪 Çıkış Yap
                </button>
            </aside>

            <main style={contentStyle}>
                <div style={headerStyle}>
                    <div>
                        <h1 style={titleStyle}>
                            Admin Paneli
                        </h1>

                        <p style={descriptionStyle}>
                            Mağaza yönetim ekranına hoş geldiniz.
                        </p>
                    </div>

                    <button
                        onClick={() =>
                            navigate("/anasayfa")
                        }
                        style={storeButtonStyle}
                    >
                        Mağazayı Gör
                    </button>
                </div>

                {loading ? (
                    <p>Bilgiler yükleniyor...</p>
                ) : (
                    <div style={cardsContainerStyle}>
                        {/* 5.GÜN - Ürün yönetimi kartı aktif hâle getirilerek ürün sayısı gösterildi. */}
                        <DashboardCard
                            icon="📦"
                            title="Ürün Yönetimi"
                            count={`${statistics.productCount} Ürün`}
                            onClick={() =>
                                navigate("/admin/products")
                            }
                        />

                        {/* 5.GÜN - Sipariş kartı aktif hâle getirilerek sipariş sayısı gösterildi. */}
                        <DashboardCard
                            icon="🛒"
                            title="Siparişler"
                            count={`${statistics.orderCount} Sipariş`}
                            onClick={() =>
                                navigate("/admin/orders")
                            }
                        />

                        {/* 5.GÜN - Kullanıcı kartı aktif hâle getirilerek kullanıcı sayısı gösterildi. */}
                        <DashboardCard
                            icon="👤"
                            title="Kullanıcılar"
                            count={`${statistics.userCount} Kullanıcı`}
                            onClick={() =>
                                navigate("/admin/users")
                            }
                        />
                    </div>
                )}

                {/* 5.GÜN - Admin panelinde yapılabilecek işlemleri açıklayan bilgi alanı eklendi. */}
                <div style={informationBoxStyle}>
                    <h3>📌 Hızlı Yönetim</h3>

                    <p>
                        Ürün ekleyebilir, mevcut ürünleri
                        güncelleyebilir, sipariş durumlarını
                        değiştirebilir ve kayıtlı kullanıcıları
                        görüntüleyebilirsiniz.
                    </p>
                </div>
            </main>
        </div>
    );
}

function DashboardCard({
    icon,
    title,
    count,
    onClick
}) {
    const [hovered, setHovered] = useState(false);

    return (
        <div
            onClick={onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                ...cardStyle,
                transform: hovered
                    ? "translateY(-5px)"
                    : "translateY(0)",
                boxShadow: hovered
                    ? "0 10px 25px rgba(0,0,0,0.15)"
                    : "0 3px 10px rgba(0,0,0,0.08)"
            }}
        >
            <h2 style={cardIconStyle}>
                {icon}
            </h2>

            <h3>{title}</h3>

            <strong style={cardCountStyle}>
                {count}
            </strong>
        </div>
    );
}

const pageStyle = {
    display: "flex",
    minHeight: "100vh",
    background: "#f6f7f9"
};

const sidebarStyle = {
    width: "260px",
    background: "#111",
    color: "#fff",
    padding: "30px",
    boxSizing: "border-box"
};

const logoStyle = {
    marginTop: 0,
    marginBottom: "25px"
};

const dividerStyle = {
    borderColor: "#333",
    marginBottom: "25px"
};

const menuButtonStyle = {
    width: "100%",
    padding: "14px",
    marginBottom: "12px",
    border: "none",
    background: "#222",
    color: "#fff",
    cursor: "pointer",
    borderRadius: "10px",
    fontSize: "15px",
    textAlign: "left"
};

const signOutButtonStyle = {
    ...menuButtonStyle,
    background: "#7d1f2d",
    marginTop: "20px"
};

const contentStyle = {
    flex: 1,
    padding: "40px"
};

const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap"
};

const titleStyle = {
    marginBottom: "8px"
};

const descriptionStyle = {
    color: "#666",
    marginTop: 0
};

const storeButtonStyle = {
    padding: "12px 22px",
    border: "none",
    borderRadius: "20px",
    background: "#111",
    color: "#fff",
    cursor: "pointer"
};

const cardsContainerStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
    marginTop: "35px"
};

const cardStyle = {
    minHeight: "170px",
    background: "#fff",
    borderRadius: "18px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    transition: "0.2s ease"
};

const cardIconStyle = {
    fontSize: "36px",
    margin: 0
};

const cardCountStyle = {
    color: "#555",
    marginTop: "8px"
};

const informationBoxStyle = {
    marginTop: "35px",
    padding: "25px",
    background: "#ffd6e5",
    borderRadius: "18px"
};

export default AdminDashboard;