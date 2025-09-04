import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, User, Gamepad2, Gift, Lock, Coins, RefreshCw, Mail, FileText, Ban, DollarSign, Users } from 'lucide-react';

const TermsAndConditions = () => {
  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl md:text-5xl font-bold gradient-text text-center mb-6">
          Términos y Condiciones de Uso
        </h1>
        <p className="text-center text-lg text-muted-foreground max-w-3xl mx-auto mb-12">
          Fecha de última actualización: 21 de agosto de 2025.
        </p>
      </motion.div>

      <div className="glass-effect p-10 rounded-2xl shadow-lg space-y-10 max-w-4xl mx-auto">
        
        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><ShieldCheck className="w-6 h-6 mr-2 text-primary"/>1. Aceptación de los Términos</h2>
          <p>
            Al registrarse y utilizar los servicios de Arena Eternal ("la Plataforma"), usted acepta y se compromete a cumplir estos Términos y Condiciones. Si no está de acuerdo con alguna parte, no podrá utilizar nuestros servicios.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><User className="w-6 h-6 mr-2 text-primary"/>2. Elegibilidad</h2>
          <p>Debe ser mayor de 18 años para participar en torneos. Al registrarse, usted declara y garantiza que cumple este requisito.</p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><User className="w-6 h-6 mr-2 text-primary"/>3. Cuenta de Usuario</h2>
          <p>
            Usted es responsable de mantener la confidencialidad de su cuenta y contraseña. La información personal será usada exclusivamente por la administración y nunca será pública.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><Gamepad2 className="w-6 h-6 mr-2 text-primary"/>4. Conducta del Usuario</h2>
          <p>
            Se espera que todos los usuarios mantengan una conducta respetuosa. El acoso, trampas (cheating) o cualquier conducta antideportiva están prohibidos y pueden resultar en suspensión de la cuenta.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><Gift className="w-6 h-6 mr-2 text-primary"/>5. Torneos y Premios</h2>
          <p>
            Arena Eternal organiza torneos con premios. La participación y posibilidad de ganar dependen exclusivamente de la habilidad y rendimiento del jugador. No garantizamos ninguna ganancia.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><Lock className="w-6 h-6 mr-2 text-primary"/>6. Política de Privacidad y Datos</h2>
          <p>
            Sus datos se utilizan únicamente para la administración, comunicación y organización de torneos. Nunca se venderán a terceros.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><Coins className="w-6 h-6 mr-2 text-primary"/>7. Moneda Interna</h2>
          <p>
            La plataforma utiliza Tickets para inscripciones en torneos. No son reembolsables ni transferibles fuera de la plataforma.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><RefreshCw className="w-6 h-6 mr-2 text-primary"/>8. Modificaciones a los Términos</h2>
          <p>
            Arena Eternal se reserva el derecho de modificar los términos en cualquier momento. Se notificará a los usuarios ante cambios relevantes.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><FileText className="w-6 h-6 mr-2 text-primary"/>9. Propiedad Intelectual</h2>
          <p>
            Todos los derechos sobre logos, nombre, marca y contenido de la plataforma pertenecen a Arena Eternal. Está prohibido su uso no autorizado.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><ShieldCheck className="w-6 h-6 mr-2 text-primary"/>10. Limitación de Responsabilidad</h2>
          <p>
            La plataforma no se hace responsable de pérdidas indirectas, interrupciones de servicio o daños derivados del uso de Arena Eternal. Tampoco es responsable de las acciones, comportamientos o publicaciones realizadas por los usuarios dentro de la plataforma.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><Ban className="w-6 h-6 mr-2 text-primary"/>11. Baneos y Descalificaciones</h2>
          <p>
            Arena Eternal se reserva el derecho de suspender o eliminar cuentas de usuarios que violen los presentes Términos. Asimismo, los organizadores podrán descalificar a equipos o jugadores en caso de incumplimiento de las reglas específicas de un torneo.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><DollarSign className="w-6 h-6 mr-2 text-primary"/>12. Condiciones de Pagos</h2>
          <p>
            Los premios serán abonados exclusivamente a través de las cuentas bancarias o medios de pago oficiales que los líderes de equipo registren en la plataforma. En torneos individuales, los pagos se realizarán directamente a las cuentas registradas por cada jugador. Los pagos estarán sujetos a verificación de identidad y cumplimiento de las reglas del torneo.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><Users className="w-6 h-6 mr-2 text-primary"/>13. No Obligación de Compra</h2>
          <p>
            El registro en la plataforma es gratuito y la adquisición de Tickets para participar en torneos es opcional. El usuario no está obligado a realizar ninguna compra para poder acceder y utilizar la plataforma.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><ShieldCheck className="w-6 h-6 mr-2 text-primary"/>14. Ley Aplicable y Jurisdicción</h2>
          <p>
            Estos Términos se rigen por las leyes de Argentina. Cualquier disputa será sometida a la jurisdicción de los tribunales competentes en Buenos Aires.
          </p>
        </section>

        <section>
          <h2 className="flex items-center text-2xl font-bold mb-3"><Mail className="w-6 h-6 mr-2 text-primary"/>15. Contacto</h2>
          <p>
            Para cualquier consulta, escriba a <a href="mailto:arenaeternal01@gmail.com" className="text-primary hover:underline">arenaeternal01@gmail.com</a>.
          </p>
        </section>
      </div>
    </div>
  );
};

export default TermsAndConditions;