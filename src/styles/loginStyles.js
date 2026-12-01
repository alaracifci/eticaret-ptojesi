const styles = {
    container: {
        minHeight: "100vh",
        background:
            "linear-gradient(135deg, #667eea, #764ba2)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        boxSizing: "border-box",
    },

    title: {
        color: "white",
        marginBottom: "30px",
        fontSize: "32px",
        fontWeight: "bold",
        textAlign: "center",
    },

    card: {
        background: "white",
        padding: "30px",
        borderRadius: "15px",
        width: "300px",
        boxShadow:
            "0 5px 15px rgba(0,0,0,0.15)",
        textAlign: "center",
    },

    subtitle: {
        marginBottom: "20px",
        color: "#444",
    },

    // 6.GÜN - Form kutularının butonla aynı genişlikte görünmesini sağlar.
    input: {
        width: "100%",
        padding: "10px",
        marginBottom: "15px",
        borderRadius: "8px",
        border: "1px solid #c5c9f5",
        boxSizing: "border-box",
        outline: "none",
    },

    // 6.GÜN - Giriş ve kayıt butonlarının mor tasarımını belirler.
    button: {
        width: "100%",
        padding: "10px",
        background: "#667eea",
        color: "white",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "bold",
        boxSizing: "border-box",
    },

    link: {
        color: "#667eea",
        textDecoration: "none",
        fontWeight: "bold",
    },
};

export default styles;