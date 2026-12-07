export function compressLogo(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
            reader.onerror = () => reject(new Error("Read failed"));
                reader.onload = () => {
                      const img = new Image();
                            img.onerror = () => reject(new Error("Image load failed"));
                                  img.onload = () => {
                                          const max = 220;
                                                  const scale = Math.min(1, max / Math.max(img.width, img.height));
                                                          const canvas = document.createElement("canvas");
                                                                  canvas.width = Math.max(1, Math.round(img.width * scale));
                                                                          canvas.height = Math.max(1, Math.round(img.height * scale));
                                                                                  canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
                                                                                          resolve(canvas.toDataURL("image/webp", 0.78));
                                                                                                };
                                                                                                      img.src = String(reader.result || "");
                                                                                                          };
                                                                                                              reader.readAsDataURL(file);
                                                                                                                });
                                                                                                                }