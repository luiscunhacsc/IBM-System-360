C     LAP LENGTH IN METERS, TOTAL TIME IN SECONDS
      K=6
      M=400
      N=720
      J=K*M
      P=FLOAT(N)*1000.0/FLOAT(J)
      WRITE (3,10) J,P
   10 FORMAT (1X,I5,' M',F8.1,' SEC PER KM')
      STOP
      END
