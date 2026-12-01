// ==========================
// GÜN 1
// Giyim mağazası için ürün listesi oluşturuldu.
// Her ürün; isim, fiyat, kategori, resim,
// beden, renk ve açıklama bilgilerine sahip.
// ==========================

const products = [

    {
        id: 1,
        isim: "Siyah Oversize Tişört",
        fiyat: 799,
        kategori: "Tişört",

        resim: "https://picsum.photos/300/350?random=1",

        bedenler: ["S", "M", "L", "XL"],

        renkler: [
            "Siyah",
            "Beyaz",
            "Gri"
        ],

        aciklama:
            "Pamuklu oversize günlük tişört."
    },

    {
        id: 2,
        isim: "Mavi Jean Pantolon",
        fiyat: 1499,
        kategori: "Pantolon",

        resim: "https://picsum.photos/300/350?random=2",

        bedenler: ["36", "38", "40", "42"],

        renkler: [
            "Mavi",
            "Lacivert"
        ],

        aciklama:
            "Slim fit jean pantolon."
    },

    {
        id: 3,
        isim: "Beyaz Gömlek",
        fiyat: 999,
        kategori: "Gömlek",

        resim: "https://picsum.photos/300/350?random=3",

        bedenler: ["S", "M", "L", "XL"],

        renkler: [
            "Beyaz"
        ],

        aciklama:
            "Klasik kesim pamuk gömlek."
    },

    {
        id: 4,
        isim: "Siyah Elbise",
        fiyat: 1899,
        kategori: "Elbise",

        resim: "https://picsum.photos/300/350?random=4",

        bedenler: ["XS", "S", "M", "L"],

        renkler: [
            "Siyah",
            "Kırmızı"
        ],

        aciklama:
            "Şık davet elbisesi."
    },

    {
        id: 5,
        isim: "Bej Trençkot",
        fiyat: 2999,
        kategori: "Ceket",

        resim: "https://picsum.photos/300/350?random=5",

        bedenler: ["S", "M", "L"],

        renkler: [
            "Bej"
        ],

        aciklama:
            "Mevsimlik trençkot."
    },

    {
        id: 6,
        isim: "Pileli Etek",
        fiyat: 1199,
        kategori: "Etek",

        resim: "https://picsum.photos/300/350?random=6",

        bedenler: ["36", "38", "40"],

        renkler: [
            "Siyah",
            "Bej"
        ],

        aciklama:
            "Günlük pileli etek."
    }

];

export default products;