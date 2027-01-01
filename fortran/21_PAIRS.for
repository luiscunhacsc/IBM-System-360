      INTEGER A(3),B(3)
      A(1)=320
      A(2)=305
      A(3)=340
      B(1)=300
      B(2)=310
      B(3)=325
      K=0
      DO 10 I=1,3
      K=K+A(I)-B(I)
   10 CONTINUE
      X=FLOAT(K)/3.0
      WRITE (3,20) X
   20 FORMAT (1X,'MEAN A-B',F7.2,' MS')
      STOP
      END
