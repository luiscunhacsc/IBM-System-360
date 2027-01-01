      READ (1,10) K,M,N
   10 FORMAT (3I4)
      IF (K) 40,40,20
   20 IF (M) 40,40,25
   25 IF (N) 40,40,30
   30 J=K*M
      P=FLOAT(N)*1000.0/FLOAT(J)
      WRITE (3,50) J,P
      GO TO 90
   40 WRITE (3,60)
   50 FORMAT (1X,I5,' M',F8.1,' SEC PER KM')
   60 FORMAT (1X,'CHECK INPUT')
   90 STOP
      END
