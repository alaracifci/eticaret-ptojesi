import {
    auth,
    db
} from "../firebase";

import {
    collection,
    deleteDoc,
    doc,
    getDocs,
    setDoc
} from "firebase/firestore";

// 6.GÜN - Giriş yapan kullanıcının favori ürünlerini getirir.
export async function getFavorites() {
    const user = auth.currentUser;

    if (!user) {
        return [];
    }

    const snapshot = await getDocs(
        collection(
            db,
            "kullanicilar",
            user.uid,
            "favoriler"
        )
    );

    return snapshot.docs.map(
        (document) => ({
            id: document.id,
            ...document.data()
        })
    );
}

// 6.GÜN - Seçilen ürünü kullanıcının favorilerine ekler.
export async function addFavorite(product) {
    const user = auth.currentUser;

    if (!user) {
        throw new Error(
            "Favorilere eklemek için giriş yapmalısınız."
        );
    }

    await setDoc(
        doc(
            db,
            "kullanicilar",
            user.uid,
            "favoriler",
            product.id
        ),
        {
            isim: product.isim,
            fiyat: Number(product.fiyat),
            kategori: product.kategori,
            resim: product.resim
        }
    );
}

// 6.GÜN - Seçilen ürünü kullanıcının favorilerinden kaldırır.
export async function removeFavorite(productId) {
    const user = auth.currentUser;

    if (!user) {
        return;
    }

    await deleteDoc(
        doc(
            db,
            "kullanicilar",
            user.uid,
            "favoriler",
            productId
        )
    );
}

// 6.GÜN - Giriş yapan kullanıcının ürünlere verdiği puanları getirir.
export async function getRatings() {
    const user = auth.currentUser;

    if (!user) {
        return {};
    }

    const snapshot = await getDocs(
        collection(
            db,
            "kullanicilar",
            user.uid,
            "puanlar"
        )
    );

    const ratings = {};

    snapshot.docs.forEach((document) => {
        ratings[document.id] =
            document.data().puan;
    });

    return ratings;
}

// 6.GÜN - Kullanıcının seçilen ürüne verdiği yıldız puanını kaydeder.
export async function saveRating(
    productId,
    rating
) {
    const user = auth.currentUser;

    if (!user) {
        throw new Error(
            "Puan vermek için giriş yapmalısınız."
        );
    }

    await setDoc(
        doc(
            db,
            "kullanicilar",
            user.uid,
            "puanlar",
            productId
        ),
        {
            puan: rating
        }
    );
}

// 6.GÜN - Kullanıcının ürüne verdiği puanı Firebase'den kaldırır.
export async function removeRating(productId) {
    const user = auth.currentUser;

    if (!user) {
        return;
    }

    await deleteDoc(
        doc(
            db,
            "kullanicilar",
            user.uid,
            "puanlar",
            productId
        )
    );
}