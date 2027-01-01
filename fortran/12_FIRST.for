      N=80
      K=0
      J=0
   10 K=K+12
      J=J+1
      IF (K-N) 10,20,20
   20 WRITE (3,30) J,K
   30 FORMAT (1X,I3,' CRATES',I5,' BOTTLES')
      STOP
      END
