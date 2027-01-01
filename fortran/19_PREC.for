      DOUBLE PRECISION D,E
      A=1.0E8
      B=A+1.0
      C=B-A
      D=1.0D8
      E=D+1.0D0
      E=E-D
      WRITE (3,10) C,E
   10 FORMAT (1X,F6.1,D16.7)
      STOP
      END
