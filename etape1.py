import cv2
import matplotlib.pyplot as plt


def lire_image(chemin):
    image = cv2.imread(chemin)
    # À TOI (1) : si image vaut None, lève une ValueError avec un message clair
    # À TOI (2) : convertis image de BGR vers RGB avec cv2.cvtColor
    if image is None:
        raise ValueError(f"Impossible de lire l'image à partir du chemin : {chemin}")
    image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    return image


if __name__ == "__main__":
    image = lire_image("photos/moi.jpeg")
    print("Dimensions :", image.shape)
    plt.imshow(image)
    plt.show()