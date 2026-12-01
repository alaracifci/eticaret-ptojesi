import {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    deleteProductForAdmin,
    getAllProductsForAdmin
} from "../services/adminService";

function AdminProducts() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const [deletingProductId, setDeletingProductId] =
        useState(null);

    // 5.GÜN - Ürünler ayrı bir admin yönetim sayfasında gösterilmek üzere Firebase'den getirildi.
    useEffect(() => {
        const loadProducts = async () => {
            try {
                const data =
                    await getAllProductsForAdmin();

                setProducts(data);
            } catch (error) {
                console.error(
                    "Admin ürün listesi hatası:",
                    error
                );

                alert(
                    "Ürünler getirilirken bir hata oluştu."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProducts();
    }, []);

    // 5.GÜN - Ürün silme işlemi ana sayfadan kaldırılarak admin ürün yönetimi sayfasına taşındı.
    const handleDeleteProduct = async (productId) => {
        const confirmed = window.confirm(
            "Bu ürünü silmek istediğinize emin misiniz?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeletingProductId(productId);

            await deleteProductForAdmin(productId);

            // 5.GÜN - Silinen ürün sayfa yenilenmeden ürün listesinden kaldırıldı.
            setProducts((currentProducts) =>
                currentProducts.filter(
                    (product) =>
                        product.id !== productId
                )
            );

            alert("Ürün silindi.");
        } catch (error) {
            console.error(
                "Ürün silme hatası:",
                error
            );

            alert(
                "Ürün silinirken bir hata oluştu."
            );
        } finally {
            setDeletingProductId(null);
        }
    };

    return (
        <div style={pageStyle}>
            <div style={headerStyle}>
                <div>
                    {/* 5.GÜN - Ürün yönetimi sayfasından admin paneline dönüş butonu eklendi. */}
                    <button
                        onClick={() => navigate("/admin")}
                        style={backButtonStyle}
                    >
                        ← Admin Paneline Dön
                    </button>

                    <h1>📦 Ürün Yönetimi</h1>

                    <p style={descriptionStyle}>
                        Ürünleri görüntüleyebilir,
                        güncelleyebilir veya silebilirsiniz.
                    </p>
                </div>

                <button
                    onClick={() =>
                        navigate("/add-product")
                    }
                    style={addButtonStyle}
                >
                    ➕ Yeni Ürün Ekle
                </button>
            </div>

            {loading ? (
                <p>Ürünler yükleniyor...</p>
            ) : products.length === 0 ? (
                <div style={emptyStyle}>
                    <h3>Henüz ürün bulunmuyor.</h3>

                    <button
                        onClick={() =>
                            navigate("/add-product")
                        }
                        style={addButtonStyle}
                    >
                        İlk Ürünü Ekle
                    </button>
                </div>
            ) : (
                <div style={gridStyle}>
                    {products.map((product) => {
                        const deleting =
                            deletingProductId === product.id;

                        return (
                            <div
                                key={product.id}
                                style={cardStyle}
                            >
                                <img
                                    src={product.resim}
                                    alt={product.isim}
                                    style={imageStyle}
                                />

                                <h3>{product.isim}</h3>

                                <p style={categoryStyle}>
                                    {product.kategori}
                                </p>

                                <strong>
                                    {Number(
                                        product.fiyat
                                    ).toLocaleString(
                                        "tr-TR"
                                    )}{" "}
                                    TL
                                </strong>

                                <div style={actionsStyle}>
                                    {/* 5.GÜN - Ürün güncelleme işlemi admin ürün yönetimi sayfasına taşındı. */}
                                    <button
                                        onClick={() =>
                                            navigate(
                                                `/update-product/${product.id}`
                                            )
                                        }
                                        style={updateButtonStyle}
                                    >
                                        ✏️ Güncelle
                                    </button>

                                    {/* 5.GÜN - Ürün silme işlemi onay mesajıyla birlikte admin sayfasına eklendi. */}
                                    <button
                                        onClick={() =>
                                            handleDeleteProduct(
                                                product.id
                                            )
                                        }
                                        disabled={deleting}
                                        style={{
                                            ...deleteButtonStyle,
                                            opacity: deleting
                                                ? 0.6
                                                : 1,
                                            cursor: deleting
                                                ? "not-allowed"
                                                : "pointer"
                                        }}
                                    >
                                        {deleting
                                            ? "Siliniyor..."
                                            : "🗑️ Sil"}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

const pageStyle = {
    minHeight: "100vh",
    background: "#f6f7f9",
    padding: "35px"
};

const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "30px"
};

const descriptionStyle = {
    color: "#666"
};

const backButtonStyle = {
    padding: "10px 18px",
    border: "none",
    borderRadius: "10px",
    background: "#111",
    color: "#fff",
    cursor: "pointer"
};

const addButtonStyle = {
    padding: "12px 22px",
    border: "none",
    borderRadius: "20px",
    background: "#111",
    color: "#fff",
    cursor: "pointer"
};

const gridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "25px"
};

const cardStyle = {
    background: "#fff",
    padding: "20px",
    borderRadius: "18px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.08)"
};

const imageStyle = {
    width: "100%",
    height: "220px",
    objectFit: "cover",
    borderRadius: "14px"
};

const categoryStyle = {
    color: "#777"
};

const actionsStyle = {
    display: "flex",
    gap: "10px",
    marginTop: "20px"
};

const updateButtonStyle = {
    flex: 1,
    padding: "11px",
    border: "none",
    borderRadius: "10px",
    background: "#ffc107",
    cursor: "pointer"
};

const deleteButtonStyle = {
    flex: 1,
    padding: "11px",
    border: "none",
    borderRadius: "10px",
    background: "#dc3545",
    color: "#fff"
};

const emptyStyle = {
    background: "#fff",
    padding: "40px",
    borderRadius: "18px",
    textAlign: "center"
};

export default AdminProducts;