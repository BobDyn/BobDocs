#ifndef BOBDAE_H
#define BOBDAE_H
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define BOBDAE_ABI_VERSION 1
enum bobdae_status {
    BOBDAE_OK = 0,
    BOBDAE_ESTATE = 1,
    BOBDAE_EARG = 2,
    BOBDAE_ERUNTIME = 3
};

typedef struct {
    size_t nx, nz, nu, nr;
} bobdae_dimensions;

/* v1 is a process-local backend. Initialize once on the calling thread.
 * The host retains argv for the instance lifetime. Process exit frees it.
 * Use the generated model_init.xml and _build directory for -f and -inputPath. */
unsigned bobdae_version(void);
int bobdae_initialize(int argc, char **argv, bobdae_dimensions *dims);
/* x and dx have nx elements, z has nz and u has nu. All vectors are contiguous
 * doubles, non-overlapping and caller-owned. A zero-length vector may be NULL.
 * r has nr elements. Only consume outputs on BOBDAE_OK. */
int bobdae_initial(bobdae_dimensions dims, double *x, double *dx, double *z);
int bobdae_residual(bobdae_dimensions dims, double t, const double *x,
                    const double *dx, const double *z, const double *u, double *r);
#ifdef __cplusplus
}
#endif
#endif
