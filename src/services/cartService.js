// ===================================================
// 1.GÜN
// Firestore Sepet İşlemleri
//
// Yapılanlar
// ✔ Sepete ürün ekleme
// ✔ Aynı ürün varsa adet artırma
// ✔ Sepeti listeleme
// ✔ Ürünü silme
// ✔ Adet artırma
// ✔ Adet azaltma
//
// 4.GÜN
// ✔ Sepetteki ürünleri sipariş olarak kaydetme
// ✔ Sipariş tamamlandıktan sonra sepeti temizleme
// ✔ Kullanıcının siparişlerini listeleme
// ===================================================

import { auth, db } from "../firebase";

import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    writeBatch
} from "firebase/firestore";

// =====================================
// 1.GÜN
// Kullanıcının sepetindeki ürünleri getirir.
// =====================================

export async function getCart() {
    const user = auth.currentUser;

    if (!user) {
        return [];
    }

    const snapshot = await getDocs(
        collection(
            db,
            "kullanicilar",
            user.uid,
            "sepet"
        )
    );

    return snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data()
    }));
}

// =====================================
// 1.GÜN
// Seçilen ürünü kullanıcının sepetine ekler.
// =====================================

export async function addToCart(product, beden, renk) {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("Sepete ürün eklemek için giriş yapmalısınız.");
    }

    const documentId =
        product.id + "_" + beden + "_" + renk;

    const ref = doc(
        db,
        "kullanicilar",
        user.uid,
        "sepet",
        documentId
    );

    const snapshot = await getDoc(ref);

    if (snapshot.exists()) {
        await updateDoc(ref, {
            adet: snapshot.data().adet + 1
        });
    } else {
        await setDoc(ref, {
            urunId: product.id,
            isim: product.isim,
            fiyat: Number(product.fiyat),
            resim: product.resim,
            beden,
            renk,
            adet: 1
        });
    }
}

// =====================================
// 1.GÜN
// Sepetteki ürünün adedini bir artırır.
// =====================================

export async function increaseQuantity(id) {
    const user = auth.currentUser;

    if (!user) {
        return;
    }

    const ref = doc(
        db,
        "kullanicilar",
        user.uid,
        "sepet",
        id
    );

    const snapshot = await getDoc(ref);

    if (!snapshot.exists()) {
        return;
    }

    await updateDoc(ref, {
        adet: snapshot.data().adet + 1
    });
}

// =====================================
// 1.GÜN
// Sepetteki ürünün adedini azaltır.
// Adet sıfıra düşerse ürünü sepetten siler.
// =====================================

export async function decreaseQuantity(id) {
    const user = auth.currentUser;

    if (!user) {
        return;
    }

    const ref = doc(
        db,
        "kullanicilar",
        user.uid,
        "sepet",
        id
    );

    const snapshot = await getDoc(ref);

    if (!snapshot.exists()) {
        return;
    }

    const yeniAdet = snapshot.data().adet - 1;

    if (yeniAdet <= 0) {
        await deleteDoc(ref);
    } else {
        await updateDoc(ref, {
            adet: yeniAdet
        });
    }
}

// =====================================
// 1.GÜN
// Seçilen ürünü kullanıcının sepetinden siler.
// =====================================

export async function removeFromCart(id) {
    const user = auth.currentUser;

    if (!user) {
        return;
    }

    await deleteDoc(
        doc(
            db,
            "kullanicilar",
            user.uid,
            "sepet",
            id
        )
    );
}

// =====================================
// 4.GÜN
// Sepetteki ürünleri yeni bir sipariş olarak kaydeder.
// Sipariş kaydedildikten sonra sepetteki ürünleri siler.
// =====================================

export async function createOrder(customerInformation) {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("Sipariş vermek için giriş yapmalısınız.");
    }

    const cart = await getCart();

    if (cart.length === 0) {
        throw new Error("Sepetiniz boş.");
    }

    // 4.GÜN - Sepetteki ürünlerin toplam fiyatını hesaplar.
    const totalAmount = cart.reduce(
        (total, product) =>
            total + Number(product.fiyat) * Number(product.adet),
        0
    );

    // 4.GÜN - Sipariş için Firebase tarafından otomatik kimlik oluşturur.
    const orderReference = doc(
        collection(
            db,
            "kullanicilar",
            user.uid,
            "siparisler"
        )
    );

    // 4.GÜN - Sipariş kaydetme ve sepet temizleme işlemlerini birlikte gerçekleştirir.
    const batch = writeBatch(db);

    batch.set(orderReference, {
        adSoyad: customerInformation.adSoyad,
        telefon: customerInformation.telefon,
        adres: customerInformation.adres,
        sehir: customerInformation.sehir,
        odemeYontemi: customerInformation.odemeYontemi,
        urunler: cart,
        toplamTutar: totalAmount,
        siparisDurumu: "Hazırlanıyor",
        kullaniciEmail: user.email,
        olusturulmaTarihi: serverTimestamp()
    });

    // 4.GÜN - Sipariş kaydedilirken sepetteki bütün ürünleri siler.
    cart.forEach((product) => {
        const cartProductReference = doc(
            db,
            "kullanicilar",
            user.uid,
            "sepet",
            product.id
        );

        batch.delete(cartProductReference);
    });

    await batch.commit();

    return orderReference.id;
}

// =====================================
// 4.GÜN
// Seçilen siparişin durumunu Firebase'de
// "İptal Edildi" olarak günceller.
// =====================================

export async function cancelOrder(orderId) {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("Siparişi iptal etmek için giriş yapmalısınız.");
    }

    const orderReference = doc(
        db,
        "kullanicilar",
        user.uid,
        "siparisler",
        orderId
    );

    await updateDoc(orderReference, {
        siparisDurumu: "İptal Edildi",
        iptalTarihi: serverTimestamp()
    });
}
// =====================================
// 4.GÜN
// Giriş yapan kullanıcının geçmiş siparişlerini
// en yeni sipariş önce olacak şekilde getirir.
// =====================================
export async function getOrders() {
    const user = auth.currentUser;

    if (!user) {
        return [];
    }

    const ordersQuery = query(
        collection(
            db,
            "kullanicilar",
            user.uid,
            "siparisler"
        ),
        orderBy("olusturulmaTarihi", "desc")
    );

    const snapshot = await getDocs(ordersQuery);

    return snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data()
    }));

}