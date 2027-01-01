      K=2
      IF (K-1) 40,5,5
    5 IF (K-3) 6,6,40
    6 GO TO (10,20,30),K
   10 N=21
      GO TO 50
   20 N=32
      GO TO 50
   30 N=28
      GO TO 50
   40 N=-1
   50 WRITE (3,60) N
   60 FORMAT (1X,I4)
      STOP
      END
