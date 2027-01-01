      K=0
      N=0
   10 READ (1,20) I
   20 FORMAT (I3)
      IF (I) 40,40,30
   30 K=K+I
      N=N+1
      GO TO 10
   40 WRITE (3,50) N,K
   50 FORMAT (1X,I3,' FILMS',I5,' MIN')
      STOP
      END
