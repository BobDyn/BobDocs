/* Run inside circuit/_build after linking with bridge.so. */
#include "bobdae.h"
#include <math.h>
#include <stdio.h>

int main(void) {
    char name[] = "model", xml[] = "-f=model_init.xml", path[] = "-inputPath=.";
    char *args[] = {name, xml, path, NULL};
    bobdae_dimensions dims;
    if (bobdae_version() != BOBDAE_ABI_VERSION ||
        bobdae_initialize(3, args, &dims) != BOBDAE_OK) return 1;
    if (dims.nx != 1 || dims.nz != 1 || dims.nu != 1 || dims.nr != 2) return 2;

    double x, dx, z, u = 0, r[2];
    if (bobdae_initial(dims, &x, &dx, &z) != BOBDAE_OK) return 3;
    if (bobdae_residual(dims, 0, &x, &dx, &z, &u, r) != BOBDAE_OK) return 4;
    printf("Residuals %.12g %.12g\n", r[0], r[1]);
    if (fabs(r[0]) > 1e-7 || fabs(r[1]) > 1e-7) return 5;
    bobdae_dimensions wrong = dims;
    wrong.nr++;
    if (bobdae_residual(wrong, 0, &x, &dx, &z, &u, r) != BOBDAE_EARG) return 6;
    if (bobdae_residual(dims, 0, &x, NULL, &z, &u, r) != BOBDAE_EARG) return 7;
    if (bobdae_residual(dims, NAN, &x, &dx, &z, &u, r) != BOBDAE_EARG) return 8;
    if (bobdae_initialize(3, args, &dims) != BOBDAE_ESTATE) return 9;
    return 0;
}
